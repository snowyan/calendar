// native/platform.hh: what the Mac and Windows each do in their own way (mac.mm, windows.cc); main.cc is the same on
// both.
#pragma once
#include <string>
#include <vector>

// a sticker's alarm: when, in milliseconds since 1970, and what it says
struct Alarm {
	long long at;
	std::string id;
	std::string title;
	std::string words;
};

struct Place {
	int x;
	int y;
};

// the folder the calendars lie in, and the one for what the app remembers
std::string calendarFolder();
std::string settingsFolder();
// where the files that come with the program lie, the folder pictures among them
std::string programFolder();
// the names of the fonts the system has
std::vector<std::string> systemFonts();
// the country the system is set to: "SE"
std::string systemRegion();

// a window of the ordinary kind: its menus, its least size
void shapeWindow(void *window);
// how far down the system's own buttons reach at the window's top left, 0 where it has none
int titleHeight();
// whether the window has no buttons of its own, so that the page closes it and sizes its upper edge
bool hasOwnFrame();
// "maximize" (and back), "move" by the held pointer, "top": size its upper edge by it
void windowCommand(void *window, const std::string &command);
// a widget: no frame, round corners, under the other windows, not in the Dock or the taskbar
void shapeWidget(void *window, int width, int height);
Place placeOf(void *window);
// at that place, or where a new widget goes when there is none; always wholly on a screen
void placeAt(void *window, bool known, Place place);
// on top of the other windows, or under them again
void putWidgetInFront(void *window, bool isInFront);
// a widget held by the pointer: from startMove on, each follow puts it where the pointer went
void startMove(void *window);
void followPointer(void *window);

// this app started once more, with arguments; the ordinary window brought to the front instead when it runs already
void startApp(const std::vector<std::string> &arguments);
bool showRunningWindow();
// one widget at a time: whether another one runs already
bool isWidgetRunning();
void holdWidgetPlace();

bool startsWithSystem();
void setStartsWithSystem(bool on);

// the alarms of one calendar, in place of those it had. On the Mac the system holds them and rings also when the app is closed;
// Windows rings them while the app or its widget runs
void setAlarms(void *window, const std::string &path, const std::vector<Alarm> &alarms);

// a calendar's file the person picks, "" for none
std::string chooseCalendar(void *window);
void openInSystem(const std::string &address);
void copyText(const std::string &text);
