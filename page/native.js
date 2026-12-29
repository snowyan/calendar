// page/native.js: what the page asks of the native window (native/main.cc binds each on window), and the same in a
// browser, where the calendars lie in the browser's own storage: for "npm run dev", and for trying the app on the
// web.
const KEPT = "calendar-file:"
const PICTURE = "calendar-picture:"
const SETTING = "calendar-setting:"

function regionOfBrowser() {
	return new Intl.Locale(navigator.language).maximize().region ?? ""
}

function keptFile(path) {
	return JSON.parse(localStorage.getItem(`${KEPT}${path}`) ?? '{"text":"","stamp":""}')
}

const browser = {
	systemFacts: async () => ({
		isWidget: location.hash === "#widget",
		isBrowser: true,
		region: regionOfBrowser(),
		folder: "",
		startsWithSystem: false,
		titleHeight: 0,
		hasOwnFrame: false,
	}),
	listCalendars: async () =>
		Object.keys(localStorage)
			.filter((key) => key.startsWith(KEPT))
			.map((key) => key.slice(KEPT.length))
			.sort(),
	readFile: async (path) => keptFile(path),
	fileStamp: async (path) => keptFile(path).stamp,
	writeFile: async (path, text) => {
		const stamp = `${Date.now()} ${Math.random()}`
		localStorage.setItem(`${KEPT}${path}`, JSON.stringify({ text, stamp }))
		return stamp
	},
	readPicture: async (path) => localStorage.getItem(`${PICTURE}${path}`) ?? "",
	writePicture: async (path, bytes) => {
		localStorage.setItem(`${PICTURE}${path}`, bytes)
		return true
	},
	readSetting: async (name) => localStorage.getItem(`${SETTING}${name}`) ?? "",
	writeSetting: async (name, text) => localStorage.setItem(`${SETTING}${name}`, text),
	chooseCalendar: async () => "",
	openInSystem: async (address) => window.open(address, "_blank", "noopener"),
	copyText: async (text) => navigator.clipboard.writeText(text),
	setStartsWithSystem: async () => false,
	showWidget: async () => true,
	showWindow: async () => true,
	closeWindow: async () => true,
	windowCommand: async () => true,
	widgetSize: async () => true,
	widgetPlace: async () => true,
	widgetInFront: async () => true,
	startMove: async () => true,
	followPointer: async () => [0, 0],
}

// the app, with a folder on the disk; the page in a browser has none
export const hasFolder = window.writePicture !== undefined

export const native = Object.fromEntries(
	Object.keys(browser).map((name) => {
		return [name, (...given) => (window[name] ?? browser[name])(...given)]
	}),
)

// what the app remembers beside the calendars: which one is open ("window"), the widget's size and place ("widget")
export async function readSetting(name) {
	let setting = {}
	try {
		setting = JSON.parse((await native.readSetting(name)) || "{}")
	} catch (error) {
		console.warn(error)
	}
	return setting
}

export async function changeSetting(name, changes) {
	await native.writeSetting(name, JSON.stringify({ ...(await readSetting(name)), ...changes }))
}
