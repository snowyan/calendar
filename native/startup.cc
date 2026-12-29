// native/startup.cc: the widget when the person signs in to Windows. An installed package has no Run key of its own
// (what it writes there stays in its private registry), so its manifest names a startup task and this turns it on and off.
#include "native/platform.hh"
#include <windows.h>
#include <asyncinfo.h>
#include <roapi.h>
#include <winstring.h>
#include <iterator>
#include <thread>

// Windows.ApplicationModel.StartupTask, which the compiler's own headers leave out
static const GUID STARTUP_TASKS = {0xee5b60bd, 0xa148, 0x41a7, {0xb2, 0x6e, 0xe8, 0xb8, 0x8a, 0x1e, 0x62, 0xf8}};
static const GUID ASYNC_INFO = {0x00000036, 0x0000, 0x0000, {0xc0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x46}};
static const wchar_t CLASS_NAME[] = L"Windows.ApplicationModel.StartupTask";
// the TaskId in native/AppxManifest.xml
static const wchar_t TASK_NAME[] = L"CalendarWidget";
static const int ENABLED = 2;
static const int ENABLED_BY_POLICY = 4;
static const int LONGEST_WAIT = 5000;
static const int STEP = 5;

template <typename Answer> struct Operation : IInspectable {
	virtual HRESULT STDMETHODCALLTYPE put_Completed(void *) = 0;
	virtual HRESULT STDMETHODCALLTYPE get_Completed(void **) = 0;
	virtual HRESULT STDMETHODCALLTYPE GetResults(Answer *) = 0;
};

struct StartupTask : IInspectable {
	virtual HRESULT STDMETHODCALLTYPE RequestEnableAsync(Operation<int> **) = 0;
	virtual HRESULT STDMETHODCALLTYPE Disable() = 0;
	virtual HRESULT STDMETHODCALLTYPE get_State(int *) = 0;
	virtual HRESULT STDMETHODCALLTYPE get_TaskId(HSTRING *) = 0;
};

struct StartupTasks : IInspectable {
	virtual HRESULT STDMETHODCALLTYPE GetForCurrentPackageAsync(void **) = 0;
	virtual HRESULT STDMETHODCALLTYPE GetAsync(HSTRING, Operation<StartupTask *> **) = 0;
};

// what the operation answers once it is done; false when it failed or took too long
template <typename Answer> static bool wait(Operation<Answer> *operation, Answer *answer) {
	IAsyncInfo *info = nullptr;
	AsyncStatus status = AsyncStatus::Started;
	if (SUCCEEDED(operation->QueryInterface(ASYNC_INFO, (void **)&info))) {
		info->get_Status(&status);
		for (int waited = 0; status == AsyncStatus::Started && waited < LONGEST_WAIT; waited += STEP) {
			Sleep(STEP);
			info->get_Status(&status);
		}
		info->Release();
	}
	bool done = status == AsyncStatus::Completed && SUCCEEDED(operation->GetResults(answer));
	operation->Release();
	return done;
}

static StartupTask *widgetTask() {
	HSTRING className = nullptr;
	HSTRING taskName = nullptr;
	StartupTasks *tasks = nullptr;
	Operation<StartupTask *> *search = nullptr;
	StartupTask *task = nullptr;
	WindowsCreateString(CLASS_NAME, (UINT32)std::size(CLASS_NAME) - 1, &className);
	WindowsCreateString(TASK_NAME, (UINT32)std::size(TASK_NAME) - 1, &taskName);
	if (SUCCEEDED(RoGetActivationFactory(className, STARTUP_TASKS, (void **)&tasks))) {
		// fails in a program that is not installed: there is no package to ask about
		if (SUCCEEDED(tasks->GetAsync(taskName, &search))) {
			wait(search, &task);
		}
		tasks->Release();
	}
	WindowsDeleteString(className);
	WindowsDeleteString(taskName);
	return task;
}

// on a thread of its own: waiting on the window's thread would hold up the answer it waits for
template <typename Work> static void withWidgetTask(Work work) {
	std::thread([&work] {
		if (SUCCEEDED(RoInitialize(RO_INIT_MULTITHREADED))) {
			StartupTask *task = widgetTask();
			if (task) {
				work(task);
				task->Release();
			}
			RoUninitialize();
		}
	}).join();
}

bool startsWithSystem() {
	int state = 0;
	withWidgetTask([&state](StartupTask *task) { task->get_State(&state); });
	return state == ENABLED || state == ENABLED_BY_POLICY;
}

// what the person turned off in Windows' own Startup settings stays off until they turn it on there
void setStartsWithSystem(bool on) {
	withWidgetTask([on](StartupTask *task) {
		Operation<int> *request = nullptr;
		int state = 0;
		if (!on) {
			task->Disable();
		} else if (SUCCEEDED(task->RequestEnableAsync(&request))) {
			wait(request, &state);
		} else {
			// it stays as it was, and the switch shows so
		}
	});
}
