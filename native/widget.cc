// native/widget.cc: CalendarWidget.exe, what Windows starts when the person signs in. A startup task gives its program
// no arguments, so this one starts Calendar.exe beside it with --widget and ends.
#include <windows.h>
#include <string>

int WINAPI WinMain(HINSTANCE, HINSTANCE, LPSTR, int) {
	wchar_t path[MAX_PATH] = L"";
	GetModuleFileNameW(nullptr, path, MAX_PATH);
	std::wstring own = path;
	std::wstring line = L"\"" + own.substr(0, own.rfind(L'\\') + 1) + L"Calendar.exe\" --widget";
	STARTUPINFOW how = {sizeof(how)};
	PROCESS_INFORMATION started = {};
	if (CreateProcessW(nullptr, &line[0], nullptr, nullptr, FALSE, 0, nullptr, nullptr, &how, &started)) {
		CloseHandle(started.hThread);
		CloseHandle(started.hProcess);
	}
	return 0;
}
