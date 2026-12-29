// native/webview/EventToken.h: the one type WebView2.h needs of the Windows SDK's header of this name, which zig does not carry.
#pragma once
typedef struct EventRegistrationToken {
	__int64 value;
} EventRegistrationToken;
