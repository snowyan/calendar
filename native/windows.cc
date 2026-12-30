// native/windows.cc: Windows' part of native/platform.hh; what comes with the sign-in is in startup.cc.
#include "native/platform.hh"
#include <windows.h>
#include <commctrl.h>
#include <commdlg.h>
#include <dwmapi.h>
#include <dwrite.h>
#include <shellapi.h>
#include <shlobj.h>
#include <algorithm>
#include <chrono>
#include <filesystem>
#include <map>

int runCalendar(const std::vector<std::string> &arguments);

static const int EDGE = 24;
static const int ROUND_CORNERS = 33;
static const int ROUND = 2;
static const wchar_t *WINDOW_LOCK = L"Local\\com.knockdata.calendar.window";
static const wchar_t *WIDGET_LOCK = L"Local\\com.knockdata.calendar.widget";
static POINT heldAt;
static RECT windowAt;
static const UINT RING_EVERY = 5000;
// an alarm missed by less than this still rings; as LATE in format/alarms.js
static const long long LATE = 10 * 60 * 1000;
static std::map<std::string, std::vector<Alarm>> alarmsByPath;
static NOTIFYICONDATAW bell = {};

static std::wstring wide(const std::string &text) {
	int length = MultiByteToWideChar(CP_UTF8, 0, text.data(), (int)text.size(), nullptr, 0);
	std::wstring answer(length, L'\0');
	MultiByteToWideChar(CP_UTF8, 0, text.data(), (int)text.size(), &answer[0], length);
	return answer;
}

static std::string narrow(const std::wstring &text) {
	int length = WideCharToMultiByte(CP_UTF8, 0, text.data(), (int)text.size(), nullptr, 0, nullptr, nullptr);
	std::string answer(length, '\0');
	WideCharToMultiByte(CP_UTF8, 0, text.data(), (int)text.size(), &answer[0], length, nullptr, nullptr);
	return answer;
}

static std::string environment(const wchar_t *name) {
	wchar_t value[MAX_PATH] = L"";
	DWORD length = GetEnvironmentVariableW(name, value, MAX_PATH);
	return narrow(std::wstring(value, length < MAX_PATH ? length : 0));
}

static std::string knownFolder(REFKNOWNFOLDERID which) {
	PWSTR path = nullptr;
	SHGetKnownFolderPath(which, 0, nullptr, &path);
	std::string answer = path ? narrow(path) : "";
	CoTaskMemFree(path);
	return answer;
}

static std::wstring ownPath() {
	wchar_t path[MAX_PATH] = L"";
	GetModuleFileNameW(nullptr, path, MAX_PATH);
	return path;
}

std::string calendarFolder() {
	std::string given = environment(L"CALENDAR_FOLDER");
	return given.empty() ? knownFolder(FOLDERID_Profile) + "\\Calendar" : given;
}

std::string settingsFolder() {
	std::string given = environment(L"CALENDAR_SETTINGS");
	return given.empty() ? knownFolder(FOLDERID_RoamingAppData) + "\\Calendar" : given;
}

std::string programFolder() {
	return narrow(std::filesystem::path(ownPath()).parent_path().wstring());
}

std::vector<std::string> systemFonts() {
	std::vector<std::string> found;
	IDWriteFactory *factory = nullptr;
	IDWriteFontCollection *fonts = nullptr;
	DWriteCreateFactory(DWRITE_FACTORY_TYPE_SHARED, __uuidof(IDWriteFactory), (IUnknown **)&factory);
	if (factory && SUCCEEDED(factory->GetSystemFontCollection(&fonts, FALSE))) {
		for (UINT32 index = 0; index < fonts->GetFontFamilyCount(); index += 1) {
			IDWriteFontFamily *family = nullptr;
			IDWriteLocalizedStrings *names = nullptr;
			if (SUCCEEDED(fonts->GetFontFamily(index, &family)) && SUCCEEDED(family->GetFamilyNames(&names))) {
				UINT32 english = 0;
				BOOL known = FALSE;
				wchar_t name[256] = L"";
				names->FindLocaleName(L"en-us", &english, &known);
				names->GetString(known ? english : 0, name, 256);
				found.push_back(narrow(name));
				names->Release();
			} else {
				// not to be read
			}
			if (family) {
				family->Release();
			} else {
				// none came
			}
		}
		fonts->Release();
	} else {
		// no font service
	}
	if (factory) {
		factory->Release();
	} else {
		// none came
	}
	return found;
}

std::string systemRegion() {
	wchar_t region[16] = L"";
	GetUserDefaultGeoName(region, 16);
	return narrow(region);
}

static HWND handleOf(void *window) {
	return (HWND)window;
}

static int pixels(HWND window, int points) {
	return MulDiv(points, (int)GetDpiForWindow(window), 96);
}

int titleHeight() {
	return 0;
}

bool hasOwnFrame() {
	return true;
}

void windowCommand(void *window, const std::string &command) {
	HWND handle = handleOf(window);
	if (command == "maximize") {
		ShowWindow(handle, IsZoomed(handle) ? SW_RESTORE : SW_MAXIMIZE);
	} else {
		// the system goes on with the held pointer as if it had pressed the title, or the upper edge
		POINT at;
		GetCursorPos(&at);
		ReleaseCapture();
		PostMessageW(handle, WM_NCLBUTTONDOWN, command == "top" ? HTTOP : HTCAPTION, MAKELPARAM(at.x, at.y));
	}
}

// the page takes the title's place; the other three edges stay the system's, and with them its shadow, its corners and
// the snapping to a side of the screen
static LRESULT CALLBACK withoutTitle(HWND window, UINT message, WPARAM word, LPARAM data, UINT_PTR, DWORD_PTR) {
	LRESULT answer;
	if (message == WM_NCCALCSIZE && word) {
		RECT &frame = ((NCCALCSIZE_PARAMS *)data)->rgrc[0];
		LONG top = frame.top;
		answer = DefSubclassProc(window, message, word, data);
		UINT dpi = GetDpiForWindow(window);
		// a maximized window reaches past the screen by its edge
		int past = GetSystemMetricsForDpi(SM_CYSIZEFRAME, dpi) + GetSystemMetricsForDpi(SM_CXPADDEDBORDER, dpi);
		frame.top = top + (IsZoomed(window) ? past : 0);
	} else {
		answer = DefSubclassProc(window, message, word, data);
	}
	return answer;
}

static RECT workAreaOf(HMONITOR screen) {
	MONITORINFO facts = {sizeof(facts)};
	GetMonitorInfoW(screen, &facts);
	return facts.rcWork;
}

// in the middle of its screen, and no larger than it: 1120 by 780 is more than a small laptop shows
static void fitToScreen(HWND window) {
	RECT frame;
	GetWindowRect(window, &frame);
	RECT room = workAreaOf(MonitorFromWindow(window, MONITOR_DEFAULTTOPRIMARY));
	int width = std::min(frame.right - frame.left, room.right - room.left);
	int height = std::min(frame.bottom - frame.top, room.bottom - room.top);
	int x = room.left + (room.right - room.left - width) / 2;
	int y = room.top + (room.bottom - room.top - height) / 2;
	SetWindowPos(window, nullptr, x, y, width, height, SWP_NOZORDER | SWP_NOACTIVATE);
}

void shapeWindow(void *window) {
	// held until this program ends: the next one started finds it
	CreateMutexW(nullptr, FALSE, WINDOW_LOCK);
	HICON icon = LoadIconW(GetModuleHandleW(nullptr), MAKEINTRESOURCEW(1));
	SendMessageW(handleOf(window), WM_SETICON, ICON_BIG, (LPARAM)icon);
	SendMessageW(handleOf(window), WM_SETICON, ICON_SMALL, (LPARAM)icon);
	SetWindowSubclass(handleOf(window), withoutTitle, 1, 0);
	SetWindowPos(handleOf(window), nullptr, 0, 0, 0, 0, SWP_FRAMECHANGED | SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER);
	fitToScreen(handleOf(window));
}

// on the desktop, or on top of the windows while it is being shown
static HWND widgetLayer = HWND_BOTTOM;

void putWidgetInFront(void *window, bool isInFront) {
	widgetLayer = isInFront ? HWND_TOPMOST : HWND_BOTTOM;
	SetWindowPos(handleOf(window), widgetLayer, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE);
}

void shapeWidget(void *window, int width, int height) {
	HWND widget = handleOf(window);
	SetWindowLongPtrW(widget, GWL_STYLE, WS_POPUP | WS_VISIBLE | WS_CLIPCHILDREN);
	SetWindowLongPtrW(widget, GWL_EXSTYLE, WS_EX_TOOLWINDOW);
	DwmSetWindowAttribute(widget, ROUND_CORNERS, &ROUND, sizeof(ROUND));
	SetWindowPos(widget, widgetLayer, 0, 0, pixels(widget, width), pixels(widget, height),
		SWP_NOMOVE | SWP_NOACTIVATE | SWP_FRAMECHANGED | SWP_SHOWWINDOW);
}

Place placeOf(void *window) {
	RECT frame;
	GetWindowRect(handleOf(window), &frame);
	return Place{(int)frame.left, (int)frame.top};
}

void placeAt(void *window, bool known, Place place) {
	HWND widget = handleOf(window);
	RECT frame;
	GetWindowRect(widget, &frame);
	int width = frame.right - frame.left;
	int height = frame.bottom - frame.top;
	RECT wanted = {place.x, place.y, place.x + width, place.y + height};
	POINT origin = {0, 0};
	HMONITOR screen = known ? MonitorFromRect(&wanted, MONITOR_DEFAULTTONEAREST)
		: MonitorFromPoint(origin, MONITOR_DEFAULTTOPRIMARY);
	RECT room = workAreaOf(screen);
	int edge = pixels(widget, EDGE);
	int x = known ? place.x : (int)room.right - width - edge;
	int y = known ? place.y : (int)room.top + edge;
	x = std::max((int)room.left, std::min((int)room.right - width, x));
	y = std::max((int)room.top, std::min((int)room.bottom - height, y));
	SetWindowPos(widget, widgetLayer, x, y, 0, 0, SWP_NOSIZE | SWP_NOACTIVATE);
}

void startMove(void *window) {
	GetCursorPos(&heldAt);
	GetWindowRect(handleOf(window), &windowAt);
}

void followPointer(void *window) {
	POINT now;
	GetCursorPos(&now);
	SetWindowPos(handleOf(window), widgetLayer, windowAt.left + now.x - heldAt.x, windowAt.top + now.y - heldAt.y, 0, 0,
		SWP_NOSIZE | SWP_NOACTIVATE);
}

void startApp(const std::vector<std::string> &arguments) {
	std::wstring line = L"\"" + ownPath() + L"\"";
	for (const auto &each : arguments) {
		line += L" " + wide(each);
	}
	STARTUPINFOW how = {sizeof(how)};
	PROCESS_INFORMATION started = {};
	if (CreateProcessW(nullptr, &line[0], nullptr, nullptr, FALSE, 0, nullptr, nullptr, &how, &started)) {
		// the new window may come to the front, which only the program the person pressed in may allow
		AllowSetForegroundWindow(started.dwProcessId);
		CloseHandle(started.hThread);
		CloseHandle(started.hProcess);
	}
}

static bool isHeld(const wchar_t *name) {
	HANDLE lock = OpenMutexW(SYNCHRONIZE, FALSE, name);
	bool held = lock != nullptr;
	if (held) {
		CloseHandle(lock);
	}
	return held;
}

bool showRunningWindow() {
	bool running = isHeld(WINDOW_LOCK);
	HWND window = running ? FindWindowW(L"webview", L"Calendar") : nullptr;
	if (window) {
		ShowWindow(window, IsIconic(window) ? SW_RESTORE : SW_SHOW);
		SetForegroundWindow(window);
	}
	return window != nullptr;
}

bool isWidgetRunning() {
	return isHeld(WIDGET_LOCK);
}

void holdWidgetPlace() {
	CreateMutexW(nullptr, FALSE, WIDGET_LOCK);
}

// an empty file for each alarm that rang: making it is what one program alone can do, so the window and the widget do not
// both ring, and neither rings again when started anew
static bool claim(const std::string &key) {
	std::wstring folder = wide(settingsFolder());
	CreateDirectoryW(folder.c_str(), nullptr);
	folder += L"\\rung";
	CreateDirectoryW(folder.c_str(), nullptr);
	std::wstring mark = folder + L"\\" + std::to_wstring(std::hash<std::string>{}(key));
	HANDLE file = CreateFileW(mark.c_str(), GENERIC_WRITE, 0, nullptr, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, nullptr);
	bool isOurs = file != INVALID_HANDLE_VALUE;
	if (isOurs) {
		CloseHandle(file);
	}
	return isOurs;
}

// a notification hangs on an icon beside the clock
static void ring(const Alarm &alarm) {
	bell.uFlags = NIF_ICON | NIF_TIP;
	Shell_NotifyIconW(NIM_ADD, &bell);
	bell.uFlags = NIF_INFO;
	bell.dwInfoFlags = NIIF_USER;
	lstrcpynW(bell.szInfoTitle, wide(alarm.title).c_str(), ARRAYSIZE(bell.szInfoTitle));
	lstrcpynW(bell.szInfo, wide(alarm.words).c_str(), ARRAYSIZE(bell.szInfo));
	Shell_NotifyIconW(NIM_MODIFY, &bell);
}

static void CALLBACK ringDue(HWND, UINT, UINT_PTR, DWORD) {
	long long now = std::chrono::duration_cast<std::chrono::milliseconds>(
		std::chrono::system_clock::now().time_since_epoch()).count();
	for (const auto &[path, alarms] : alarmsByPath) {
		for (const auto &alarm : alarms) {
			if (alarm.at <= now && now - alarm.at < LATE && claim(path + "|" + alarm.id)) {
				ring(alarm);
			}
		}
	}
}

void setAlarms(void *window, const std::string &path, const std::vector<Alarm> &alarms) {
	if (bell.cbSize == 0) {
		bell.cbSize = sizeof(bell);
		bell.hWnd = handleOf(window);
		bell.uID = 1;
		bell.hIcon = LoadIconW(GetModuleHandleW(nullptr), MAKEINTRESOURCEW(1));
		lstrcpynW(bell.szTip, L"Calendar", ARRAYSIZE(bell.szTip));
		SetTimer(nullptr, 0, RING_EVERY, ringDue);
	}
	alarmsByPath[path] = alarms;
	ringDue(nullptr, 0, 0, 0);
}

std::string chooseCalendar(void *window) {
	wchar_t path[MAX_PATH] = L"";
	std::wstring folder = wide(calendarFolder());
	OPENFILENAMEW question = {sizeof(question)};
	question.hwndOwner = handleOf(window);
	question.lpstrFilter = L"Calendars (*.calendar.md)\0*.calendar.md\0";
	question.lpstrFile = path;
	question.nMaxFile = MAX_PATH;
	question.lpstrInitialDir = folder.c_str();
	question.Flags = OFN_FILEMUSTEXIST | OFN_NOCHANGEDIR;
	return GetOpenFileNameW(&question) ? narrow(path) : "";
}

void openInSystem(const std::string &address) {
	if (address.compare(0, 8, "https://") == 0) {
		ShellExecuteW(nullptr, L"open", wide(address).c_str(), nullptr, nullptr, SW_SHOWNORMAL);
	} else {
		std::wstring what = L"/select,\"" + wide(address) + L"\"";
		ShellExecuteW(nullptr, L"open", L"explorer.exe", what.c_str(), nullptr, SW_SHOWNORMAL);
	}
}

void copyText(const std::string &text) {
	std::wstring words = wide(text);
	size_t size = (words.size() + 1) * sizeof(wchar_t);
	HGLOBAL memory = GlobalAlloc(GMEM_MOVEABLE, size);
	if (memory && OpenClipboard(nullptr)) {
		memcpy(GlobalLock(memory), words.c_str(), size);
		GlobalUnlock(memory);
		EmptyClipboard();
		SetClipboardData(CF_UNICODETEXT, memory);
		CloseClipboard();
	}
}

int WINAPI WinMain(HINSTANCE, HINSTANCE, LPSTR, int) {
	int count = 0;
	LPWSTR *values = CommandLineToArgvW(GetCommandLineW(), &count);
	std::vector<std::string> arguments;
	for (int each = 1; each < count; each += 1) {
		arguments.push_back(narrow(values[each]));
	}
	LocalFree(values);
	int answer = runCalendar(arguments);
	// no icon is left behind beside the clock
	Shell_NotifyIconW(NIM_DELETE, &bell);
	return answer;
}
