// native/mac.mm: the Mac's part of native/platform.hh.
#include "native/platform.hh"
#import <Cocoa/Cocoa.h>
#import <UserNotifications/UserNotifications.h>
#import <WebKit/WebKit.h>
#import <objc/runtime.h>
#include <fcntl.h>
#include <sys/file.h>

int runCalendar(const std::vector<std::string> &arguments);

static const int EDGE = 24;
static const int CORNER = 22;
static NSString *const LOGIN_NAME = @"com.knockdata.calendar.widget";
static NSPoint heldAt;
static NSPoint windowAt;

static NSString *words(const std::string &text) {
	return [NSString stringWithUTF8String:text.c_str()];
}

static NSWindow *windowOf(void *window) {
	return (__bridge NSWindow *)window;
}

std::string calendarFolder() {
	const char *given = getenv("CALENDAR_FOLDER");
	return given ? given : [NSHomeDirectory() stringByAppendingPathComponent:@"Calendar"].UTF8String;
}

std::string settingsFolder() {
	const char *given = getenv("CALENDAR_SETTINGS");
	return given ? given
		: [NSHomeDirectory() stringByAppendingPathComponent:@"Library/Application Support/Calendar"].UTF8String;
}

std::string programFolder() {
	return NSBundle.mainBundle.resourcePath.UTF8String;
}

std::vector<std::string> systemFonts() {
	std::vector<std::string> names;
	for (NSString *family in NSFontManager.sharedFontManager.availableFontFamilies) {
		names.push_back(family.UTF8String);
	}
	return names;
}

std::string systemRegion() {
	NSString *region = NSLocale.currentLocale.countryCode;
	return region ? region.UTF8String : "";
}

static void addCommand(NSMenu *menu, NSString *title, SEL action, NSString *key) {
	[menu addItemWithTitle:title action:action keyEquivalent:key];
}

static void addMenu(NSMenu *bar, NSMenu *menu) {
	NSMenuItem *item = [[NSMenuItem alloc] init];
	item.submenu = menu;
	[bar addItem:item];
}

// without these menus the keys for Copy, Paste, Close and Quit do nothing
static void makeMenus() {
	NSMenu *bar = [[NSMenu alloc] init];
	NSMenu *own = [[NSMenu alloc] initWithTitle:@"Calendar"];
	addCommand(own, @"About Calendar", @selector(orderFrontStandardAboutPanel:), @"");
	[own addItem:NSMenuItem.separatorItem];
	addCommand(own, @"Hide Calendar", @selector(hide:), @"h");
	addCommand(own, @"Quit Calendar", @selector(terminate:), @"q");
	addMenu(bar, own);
	NSMenu *edit = [[NSMenu alloc] initWithTitle:@"Edit"];
	addCommand(edit, @"Cut", @selector(cut:), @"x");
	addCommand(edit, @"Copy", @selector(copy:), @"c");
	addCommand(edit, @"Paste", @selector(paste:), @"v");
	addCommand(edit, @"Select All", @selector(selectAll:), @"a");
	addMenu(bar, edit);
	NSMenu *window = [[NSMenu alloc] initWithTitle:@"Window"];
	addCommand(window, @"Close", @selector(performClose:), @"w");
	addCommand(window, @"Minimize", @selector(performMiniaturize:), @"m");
	addCommand(window, @"Enter Full Screen", @selector(toggleFullScreen:), @"f");
	addMenu(bar, window);
	NSApp.mainMenu = bar;
}

int titleHeight() {
	return 40;
}

bool hasOwnFrame() {
	return false;
}

void windowCommand(void *window, const std::string &command) {
	NSWindow *held = windowOf(window);
	if (command == "maximize") {
		[held performZoom:nil];
	} else if (NSEvent.pressedMouseButtons & 1) {
		// the system goes on with the held pointer as if it had pressed the title
		NSEvent *now = NSApp.currentEvent;
		bool isPress = now.type == NSEventTypeLeftMouseDown || now.type == NSEventTypeLeftMouseDragged;
		[held performWindowDragWithEvent:isPress ? now : [NSEvent mouseEventWithType:NSEventTypeLeftMouseDown
			location:held.mouseLocationOutsideOfEventStream modifierFlags:0 timestamp:NSProcessInfo.processInfo.systemUptime
			windowNumber:held.windowNumber context:nil eventNumber:0 clickCount:1 pressure:1]];
	} else {
		// let go already
	}
}

// an empty toolbar makes the title 52 points high, with the three buttons in its middle: one row with the page's bar. In full screen it
// would lie over the page, so it goes for as long
static void makeRow(NSWindow *window) {
	NSToolbar *row = [[NSToolbar alloc] initWithIdentifier:@"row"];
	window.toolbar = row;
	window.toolbarStyle = NSWindowToolbarStyleUnified;
	window.titlebarSeparatorStyle = NSTitlebarSeparatorStyleNone;
	NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
	[center addObserverForName:NSWindowWillEnterFullScreenNotification object:window queue:nil
		usingBlock:^(NSNotification *) { window.toolbar = nil; }];
	[center addObserverForName:NSWindowDidExitFullScreenNotification object:window queue:nil
		usingBlock:^(NSNotification *) { window.toolbar = row; }];
}

void shapeWindow(void *window) {
	makeMenus();
	// the photo reaches up under the title
	windowOf(window).styleMask |= NSWindowStyleMaskFullSizeContentView;
	windowOf(window).titlebarAppearsTransparent = YES;
	windowOf(window).titleVisibility = NSWindowTitleHidden;
	makeRow(windowOf(window));
	windowOf(window).minSize = NSMakeSize(720, 560);
	windowOf(window).collectionBehavior = NSWindowCollectionBehaviorFullScreenPrimary;
	[windowOf(window) center];
}

// a widget is under the other windows and never the active one: its first click counts too
static void takeFirstClick(NSView *view) {
	class_replaceMethod(view.class, @selector(acceptsFirstMouse:),
		imp_implementationWithBlock(^BOOL(id, NSEvent *) { return YES; }), "B@:@");
}

// the app opened from the Finder while only its widget runs: the system wakes the widget, which then opens the calendar
@interface Reopening : NSObject
@end

@implementation Reopening
- (void)reopen:(NSAppleEventDescriptor *)event answer:(NSAppleEventDescriptor *)answer {
	if (showRunningWindow()) {
		// in front now
	} else {
		startApp({});
	}
}
@end

static void openCalendarWhenOpenedAgain() {
	static Reopening *reopening = nil;
	if (reopening) {
		// listening already
	} else {
		reopening = [[Reopening alloc] init];
		[NSAppleEventManager.sharedAppleEventManager setEventHandler:reopening andSelector:@selector(reopen:answer:)
			forEventClass:kCoreEventClass andEventID:kAEReopenApplication];
	}
}

// on the desktop, or on top of the windows while it is being shown
static NSWindowLevel widgetLevel = CGWindowLevelForKey(kCGDesktopIconWindowLevelKey) + 1;

void putWidgetInFront(void *window, bool isInFront) {
	widgetLevel = isInFront ? NSFloatingWindowLevel : CGWindowLevelForKey(kCGDesktopIconWindowLevelKey) + 1;
	windowOf(window).level = widgetLevel;
	[windowOf(window) orderFrontRegardless];
}

void shapeWidget(void *window, int width, int height) {
	NSWindow *widget = windowOf(window);
	takeFirstClick(widget.contentView);
	openCalendarWhenOpenedAgain();
	[NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
	widget.styleMask = NSWindowStyleMaskBorderless;
	widget.level = widgetLevel;
	widget.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces | NSWindowCollectionBehaviorStationary |
		NSWindowCollectionBehaviorIgnoresCycle;
	widget.opaque = NO;
	widget.backgroundColor = NSColor.clearColor;
	widget.hasShadow = YES;
	[widget setContentSize:NSMakeSize(width, height)];
	widget.contentView.wantsLayer = YES;
	widget.contentView.layer.cornerRadius = CORNER;
	widget.contentView.layer.masksToBounds = YES;
	[widget invalidateShadow];
	[widget orderFrontRegardless];
}

// a place is told from the top left of the first screen, as Windows tells it
static CGFloat topOf(NSRect frame) {
	return NSMaxY(NSScreen.screens.firstObject.frame) - NSMaxY(frame);
}

Place placeOf(void *window) {
	NSRect frame = windowOf(window).frame;
	return Place{(int)NSMinX(frame), (int)topOf(frame)};
}

void placeAt(void *window, bool known, Place place) {
	NSWindow *widget = windowOf(window);
	NSRect frame = widget.frame;
	NSScreen *screen = NSScreen.screens.firstObject;
	if (known) {
		frame.origin = NSMakePoint(place.x, NSMaxY(screen.frame) - place.y - NSHeight(frame));
		for (NSScreen *each in NSScreen.screens) {
			screen = NSIntersectsRect(each.frame, frame) ? each : screen;
		}
	} else {
		frame.origin = NSMakePoint(NSMaxX(screen.visibleFrame) - NSWidth(frame) - EDGE,
			NSMaxY(screen.visibleFrame) - NSHeight(frame) - EDGE);
	}
	NSRect room = screen.visibleFrame;
	frame.origin.x = MAX(NSMinX(room), MIN(NSMaxX(room) - NSWidth(frame), NSMinX(frame)));
	frame.origin.y = MAX(NSMinY(room), MIN(NSMaxY(room) - NSHeight(frame), NSMinY(frame)));
	[widget setFrameOrigin:frame.origin];
}

void startMove(void *window) {
	heldAt = NSEvent.mouseLocation;
	windowAt = windowOf(window).frame.origin;
}

void followPointer(void *window) {
	NSPoint now = NSEvent.mouseLocation;
	[windowOf(window) setFrameOrigin:NSMakePoint(windowAt.x + now.x - heldAt.x, windowAt.y + now.y - heldAt.y)];
}

void startApp(const std::vector<std::string> &arguments) {
	NSMutableArray *list = [NSMutableArray array];
	for (const auto &each : arguments) {
		[list addObject:words(each)];
	}
	NSWorkspaceOpenConfiguration *how = [NSWorkspaceOpenConfiguration configuration];
	how.arguments = list;
	how.environment = NSProcessInfo.processInfo.environment;
	how.createsNewApplicationInstance = YES;
	how.activates = arguments.empty();
	[NSWorkspace.sharedWorkspace openApplicationAtURL:NSBundle.mainBundle.bundleURL configuration:how
		completionHandler:nil];
}

bool showRunningWindow() {
	bool found = false;
	NSString *own = NSBundle.mainBundle.bundleIdentifier;
	for (NSRunningApplication *each in own ? [NSRunningApplication runningApplicationsWithBundleIdentifier:own] : @[]) {
		bool isWindow = each.activationPolicy == NSApplicationActivationPolicyRegular;
		if (isWindow && each.processIdentifier != getpid() && !found) {
			[each activateWithOptions:NSApplicationActivateAllWindows];
			found = true;
		}
	}
	return found;
}

// the widget holds a lock on this file for as long as it runs
static int openWidgetLock() {
	NSString *folder = words(settingsFolder());
	[NSFileManager.defaultManager createDirectoryAtPath:folder withIntermediateDirectories:YES attributes:nil error:nil];
	return open([folder stringByAppendingPathComponent:@"widget.lock"].fileSystemRepresentation,
		O_CREAT | O_RDWR | O_CLOEXEC, 0600);
}

bool isWidgetRunning() {
	int file = openWidgetLock();
	bool isFree = flock(file, LOCK_EX | LOCK_NB) == 0;
	close(file);
	return !isFree;
}

void holdWidgetPlace() {
	flock(openWidgetLock(), LOCK_EX | LOCK_NB);
}

static NSString *loginFile() {
	NSString *folder = [NSHomeDirectory() stringByAppendingPathComponent:@"Library/LaunchAgents"];
	return [folder stringByAppendingPathComponent:[LOGIN_NAME stringByAppendingString:@".plist"]];
}

bool startsWithSystem() {
	return [NSFileManager.defaultManager fileExistsAtPath:loginFile()];
}

void setStartsWithSystem(bool on) {
	if (on) {
		NSDictionary *entry = @{
			@"Label": LOGIN_NAME,
			@"ProgramArguments": @[NSBundle.mainBundle.executablePath, @"--widget"],
			@"RunAtLoad": @YES,
		};
		[NSFileManager.defaultManager createDirectoryAtPath:loginFile().stringByDeletingLastPathComponent
			withIntermediateDirectories:YES attributes:nil error:nil];
		[entry writeToFile:loginFile() atomically:YES];
	} else {
		[NSFileManager.defaultManager removeItemAtPath:loginFile() error:nil];
	}
}

// without this a notification stays unseen while the app is in front
@interface Ringing : NSObject <UNUserNotificationCenterDelegate>
@end

@implementation Ringing
- (void)userNotificationCenter:(UNUserNotificationCenter *)center willPresentNotification:(UNNotification *)notification
		withCompletionHandler:(void (^)(UNNotificationPresentationOptions))answer {
	answer(UNNotificationPresentationOptionBanner | UNNotificationPresentationOptionSound);
}
@end

static void addRequests(NSArray<UNNotificationRequest *> *requests) {
	UNUserNotificationCenter *center = UNUserNotificationCenter.currentNotificationCenter;
	if (requests.count > 0) {
		// the system asks the person the first time there is an alarm
		[center requestAuthorizationWithOptions:UNAuthorizationOptionAlert | UNAuthorizationOptionSound
			completionHandler:^(BOOL allowed, NSError *) {
				for (UNNotificationRequest *request in allowed ? requests : @[]) {
					[center addNotificationRequest:request withCompletionHandler:nil];
				}
			}];
	}
}

// a request's name is its calendar's path and the alarm's own id: the same one added again takes the old one's place
void setAlarms(void *, const std::string &path, const std::vector<Alarm> &alarms) {
	static Ringing *ringing = [[Ringing alloc] init];
	UNUserNotificationCenter *center = UNUserNotificationCenter.currentNotificationCenter;
	center.delegate = ringing;
	NSString *own = [words(path) stringByAppendingString:@"|"];
	NSMutableArray<UNNotificationRequest *> *requests = [NSMutableArray array];
	NSMutableSet<NSString *> *names = [NSMutableSet set];
	for (const auto &alarm : alarms) {
		NSDate *at = [NSDate dateWithTimeIntervalSince1970:alarm.at / 1000.0];
		// a past one has rung, or its time went by while nobody held it
		if (at.timeIntervalSinceNow > 0) {
			UNMutableNotificationContent *content = [[UNMutableNotificationContent alloc] init];
			content.title = words(alarm.title);
			content.body = words(alarm.words);
			content.sound = UNNotificationSound.defaultSound;
			NSCalendarUnit units = NSCalendarUnitYear | NSCalendarUnitMonth | NSCalendarUnitDay | NSCalendarUnitHour |
				NSCalendarUnitMinute | NSCalendarUnitSecond;
			UNCalendarNotificationTrigger *trigger = [UNCalendarNotificationTrigger
				triggerWithDateMatchingComponents:[NSCalendar.currentCalendar components:units fromDate:at] repeats:NO];
			NSString *name = [own stringByAppendingString:words(alarm.id)];
			[names addObject:name];
			[requests addObject:[UNNotificationRequest requestWithIdentifier:name content:content trigger:trigger]];
		}
	}
	[center getPendingNotificationRequestsWithCompletionHandler:^(NSArray<UNNotificationRequest *> *pending) {
		NSMutableArray<NSString *> *gone = [NSMutableArray array];
		for (UNNotificationRequest *request in pending) {
			if ([request.identifier hasPrefix:own] && ![names containsObject:request.identifier]) {
				[gone addObject:request.identifier];
			}
		}
		[center removePendingNotificationRequestsWithIdentifiers:gone];
		addRequests(requests);
	}];
}

std::string chooseCalendar(void *) {
	NSOpenPanel *panel = [NSOpenPanel openPanel];
	panel.directoryURL = [NSURL fileURLWithPath:words(calendarFolder())];
	panel.message = @"Choose a calendar: a file that ends in .calendar.md";
	return [panel runModal] == NSModalResponseOK ? panel.URL.path.UTF8String : "";
}

void openInSystem(const std::string &address) {
	NSString *text = words(address);
	NSURL *place = [text hasPrefix:@"https://"] ? [NSURL URLWithString:text] : [NSURL fileURLWithPath:text];
	if (place.isFileURL) {
		[NSWorkspace.sharedWorkspace activateFileViewerSelectingURLs:@[place]];
	} else {
		[NSWorkspace.sharedWorkspace openURL:place];
	}
}

void copyText(const std::string &text) {
	[NSPasteboard.generalPasteboard clearContents];
	[NSPasteboard.generalPasteboard setString:words(text) forType:NSPasteboardTypeString];
}

int main(int count, char **values) {
	@autoreleasepool {
		return runCalendar(std::vector<std::string>(values + 1, values + count));
	}
}
