// native/main.cc: the window and what the page may ask of it. The page (page/, built into one HTML file) is in
// build/page.h.
//
//   Calendar                    the whole calendar in a window
//   Calendar --widget           the small one on the desktop, a program of its own that reads the same file
//
// A function is called with a JSON list and answers JSON: window.readFile("/…/2027.calendar.md") in the page.
#include "webview/webview.h"
#include "build/page.h"
#include "native/platform.hh"
#include <cstring>
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <set>
#include <sstream>

namespace files = std::filesystem;
using webview::detail::json_escape;
using webview::detail::json_parse;

static const std::string ENDING = ".calendar.md";
static const std::set<std::string> PICTURE_KINDS = {".jpg", ".webp", ".mp4", ".mov", ".webm"};

static files::path pathOf(const std::string &text) {
	return files::u8path(text);
}

static std::string textOf(const files::path &path) {
	return path.u8string();
}

static std::string readAll(const files::path &path) {
	std::ifstream file(path, std::ios::binary);
	std::stringstream text;
	text << file.rdbuf();
	return text.str();
}

// written beside it first and then put in its place, so a file is never half written
static bool writeAll(const files::path &path, const std::string &text) {
	std::error_code problem;
	files::create_directories(path.parent_path(), problem);
	files::path beside = path;
	beside += ".new";
	{
		std::ofstream file(beside, std::ios::binary | std::ios::trunc);
		file << text;
		file.flush();
		if (file.good()) {
			problem.clear();
		} else {
			problem = std::make_error_code(std::errc::io_error);
		}
	}
	if (problem) {
		std::error_code ignored;
		files::remove(beside, ignored);
	} else {
		files::rename(beside, path, problem);
	}
	return !problem;
}

// when a file was last written, "" when it is not there: the page asks it to see another program's change
static std::string stampOf(const files::path &path) {
	std::error_code problem;
	auto time = files::last_write_time(path, problem);
	return problem ? "" : std::to_string((long long)time.time_since_epoch().count());
}

static bool isCalendar(const files::path &path) {
	std::string name = textOf(path.filename());
	return name.size() > ENDING.size() && name.compare(name.size() - ENDING.size(), ENDING.size(), ENDING) == 0;
}

static std::string listCalendars() {
	std::vector<std::string> paths;
	std::error_code problem;
	for (const auto &entry : files::directory_iterator(pathOf(calendarFolder()), problem)) {
		if (isCalendar(entry.path())) {
			paths.push_back(json_escape(textOf(entry.path())));
		}
	}
	std::sort(paths.begin(), paths.end());
	std::string list;
	for (const auto &path : paths) {
		list += (list.empty() ? "" : ",") + path;
	}
	return "[" + list + "]";
}

static const char *LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

static std::string base64(const std::string &bytes) {
	std::string text;
	text.reserve(bytes.size() * 4 / 3 + 4);
	for (size_t at = 0; at < bytes.size(); at += 3) {
		size_t left = bytes.size() - at;
		unsigned value = (unsigned char)bytes[at] << 16;
		value |= left > 1 ? (unsigned char)bytes[at + 1] << 8 : 0;
		value |= left > 2 ? (unsigned char)bytes[at + 2] : 0;
		text += LETTERS[value >> 18 & 63];
		text += LETTERS[value >> 12 & 63];
		text += left > 1 ? LETTERS[value >> 6 & 63] : '=';
		text += left > 2 ? LETTERS[value & 63] : '=';
	}
	return text;
}

static std::string bytesOf(const std::string &text) {
	std::string bytes;
	unsigned value = 0;
	int bits = 0;
	for (char letter : text) {
		const char *found = letter == 0 ? nullptr : strchr(LETTERS, letter);
		if (found) {
			value = value << 6 | (unsigned)(found - LETTERS);
			bits += 6;
			if (bits >= 8) {
				bits -= 8;
				bytes += (char)(value >> bits & 255);
			} else {
				// the next letter fills the byte
			}
		} else {
			// the "=" at the end
		}
	}
	return bytes;
}

// a picture or a short video in a folder "pictures": the only other files the page may write
static bool isPicture(const files::path &path) {
	std::string kind = textOf(path.extension());
	return textOf(path.parent_path().filename()) == "pictures" && PICTURE_KINDS.count(kind) > 0;
}

// what one word names in what the app remembers: "window", "widget"
static files::path settingPath(const std::string &name) {
	return pathOf(settingsFolder()) / (name == "widget" ? "widget.json" : "window.json");
}

static std::string yesOrNo(bool yes) {
	return yes ? "true" : "false";
}

static void bindFiles(webview::webview &window) {
	window.bind("listCalendars", [](const std::string &) { return listCalendars(); });
	window.bind("readFile", [](const std::string &given) {
		files::path path = pathOf(json_parse(given, "", 0));
		return "{\"text\":" + json_escape(readAll(path)) + ",\"stamp\":" + json_escape(stampOf(path)) + "}";
	});
	window.bind("fileStamp", [](const std::string &given) {
		return json_escape(stampOf(pathOf(json_parse(given, "", 0))));
	});
	// writeFile(path, text): only a calendar's file, and never an empty one; answers its new stamp, "" when it was not
	// written
	window.bind("writeFile", [](const std::string &given) {
		files::path path = pathOf(json_parse(given, "", 0));
		std::string text = json_parse(given, "", 1);
		bool written = isCalendar(path) && !text.empty() && writeAll(path, text);
		return json_escape(written ? stampOf(path) : "");
	});
	// readPicture(path): a picture beside a calendar's file, as base64
	window.bind("readPicture", [](const std::string &given) {
		return json_escape(base64(readAll(pathOf(json_parse(given, "", 0)))));
	});
	// readOwnPicture("pictures/june.mp4"): one that came with the program, as base64
	window.bind("readOwnPicture", [](const std::string &given) {
		return json_escape(base64(readAll(pathOf(programFolder()) / pathOf(json_parse(given, "", 0)))));
	});
	// writePicture(path, base64): a picture into the folder "pictures"
	window.bind("writePicture", [](const std::string &given) {
		files::path path = pathOf(json_parse(given, "", 0));
		return yesOrNo(isPicture(path) && writeAll(path, bytesOf(json_parse(given, "", 1))));
	});
	window.bind("readSetting", [](const std::string &given) {
		return json_escape(readAll(settingPath(json_parse(given, "", 0))));
	});
	window.bind("writeSetting", [](const std::string &given) {
		return yesOrNo(writeAll(settingPath(json_parse(given, "", 0)), json_parse(given, "", 1)));
	});
}

// [{ at, id, title, words }]
static std::vector<Alarm> alarmsOf(const std::string &list) {
	std::vector<Alarm> alarms;
	std::string each = json_parse(list, "", 0);
	for (int index = 1; !each.empty(); index += 1) {
		alarms.push_back(Alarm{std::stoll(json_parse(each, "at", -1)), json_parse(each, "id", -1),
			json_parse(each, "title", -1), json_parse(each, "words", -1)});
		each = json_parse(list, "", index);
	}
	return alarms;
}

static void bindSystem(webview::webview &window, bool isWidget) {
	void *handle = window.window().value();
	window.bind("systemFacts", [isWidget](const std::string &) {
		return "{\"isWidget\":" + yesOrNo(isWidget) + ",\"region\":" + json_escape(systemRegion()) +
			",\"folder\":" + json_escape(calendarFolder()) + ",\"startsWithSystem\":" + yesOrNo(startsWithSystem()) +
			",\"titleHeight\":" + std::to_string(titleHeight()) + ",\"hasOwnFrame\":" + yesOrNo(hasOwnFrame()) + "}";
	});
	// systemFonts(): ["Hoefler Text", …]
	window.bind("systemFonts", [](const std::string &) {
		std::string list;
		for (const std::string &name : systemFonts()) {
			list += (list.empty() ? "" : ",") + json_escape(name);
		}
		return "[" + list + "]";
	});
	window.bind("windowCommand", [handle](const std::string &given) {
		windowCommand(handle, json_parse(given, "", 0));
		return std::string("true");
	});
	// setAlarms(path, alarms)
	window.bind("setAlarms", [handle](const std::string &given) {
		setAlarms(handle, json_parse(given, "", 0), alarmsOf(json_parse(given, "", 1)));
		return std::string("true");
	});
	window.bind("chooseCalendar", [handle](const std::string &) { return json_escape(chooseCalendar(handle)); });
	window.bind("openInSystem", [](const std::string &given) {
		openInSystem(json_parse(given, "", 0));
		return std::string("true");
	});
	window.bind("copyText", [](const std::string &given) {
		copyText(json_parse(given, "", 0));
		return std::string("true");
	});
	window.bind("setStartsWithSystem", [](const std::string &given) {
		setStartsWithSystem(json_parse(given, "", 0) == "true");
		return yesOrNo(startsWithSystem());
	});
	window.bind("showWidget", [](const std::string &) {
		startApp({"--widget"});
		return std::string("true");
	});
	window.bind("showWindow", [](const std::string &) {
		if (showRunningWindow()) {
			// in front now
		} else {
			startApp({});
		}
		return std::string("true");
	});
	window.bind("closeWindow", [&window](const std::string &) {
		window.terminate();
		return std::string("true");
	});
}

static void bindWidget(webview::webview &window) {
	void *handle = window.window().value();
	// widgetSize(width, height)
	window.bind("widgetSize", [handle](const std::string &given) {
		Place place = placeOf(handle);
		shapeWidget(handle, std::stoi(json_parse(given, "", 0)), std::stoi(json_parse(given, "", 1)));
		placeAt(handle, true, place);
		return std::string("true");
	});
	// widgetPlace(x, y), or nothing given: where a new one goes
	window.bind("widgetPlace", [handle](const std::string &given) {
		std::string x = json_parse(given, "", 0);
		std::string y = json_parse(given, "", 1);
		bool known = !x.empty() && !y.empty();
		placeAt(handle, known, known ? Place{std::stoi(x), std::stoi(y)} : Place{0, 0});
		return std::string("true");
	});
	window.bind("widgetInFront", [handle](const std::string &given) {
		putWidgetInFront(handle, json_parse(given, "", 0) == "true");
		return std::string("true");
	});
	window.bind("startMove", [handle](const std::string &) {
		startMove(handle);
		return std::string("true");
	});
	// followPointer(): answers where the widget is now
	window.bind("followPointer", [handle](const std::string &) {
		followPointer(handle);
		Place place = placeOf(handle);
		return "[" + std::to_string(place.x) + "," + std::to_string(place.y) + "]";
	});
}

#ifdef _WIN32
// Windows' web view refuses a page of more than 2 MB in base64, 1.5 MB as it is, and stays white without a word: it is
// given this small one, which asks for the whole page and puts it in its own place
static const char *FIRST_PAGE = "<!doctype html><script>readPage().then((page) => {"
	"document.open(); document.write(page); document.close() })</script>";

static void showPage(webview::webview &window) {
	window.bind("readPage", [](const std::string &) {
		return json_escape(std::string((const char *)PAGE, sizeof(PAGE)));
	});
	window.set_html(FIRST_PAGE);
}
#else
static void showPage(webview::webview &window) {
	window.set_html(std::string((const char *)PAGE, sizeof(PAGE)));
}
#endif

int runCalendar(const std::vector<std::string> &arguments) {
	bool isWidget = std::find(arguments.begin(), arguments.end(), "--widget") != arguments.end();
	if (isWidget ? isWidgetRunning() : showRunningWindow()) {
		// one of each is enough
	} else {
		webview::webview window(false, nullptr);
		if (isWidget) {
			holdWidgetPlace();
			window.set_title("Calendar Widget");
			shapeWidget(window.window().value(), 360, 170);
			placeAt(window.window().value(), false, Place{0, 0});
			bindWidget(window);
		} else {
			window.set_title("Calendar");
			window.set_size(1120, 780, WEBVIEW_HINT_NONE);
			shapeWindow(window.window().value());
		}
		bindFiles(window);
		bindSystem(window, isWidget);
		showPage(window);
		window.run();
	}
	return 0;
}
