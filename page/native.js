// page/native.js: what the page asks of the native window (native/main.cc binds each on window), and the same in a
// browser, where the calendars lie in the browser's own storage: for "npm run dev", and for trying the app on the
// web.
import { LATE } from "../format/alarms.js"
import { lettersOf } from "./letters.js"

const KEPT = "calendar-file:"
const PICTURE = "calendar-picture:"
const SETTING = "calendar-setting:"
const RUNG = "calendar-rung"
const RING_EVERY = 5000
// the alarms of each calendar opened in this tab
const alarmsByPath = {}

// an alarm that is due rings once, also after the page is loaded again
function ringDue() {
	const rung = JSON.parse(localStorage.getItem(RUNG) ?? "[]")
	const now = Date.now()
	for (const [path, alarms] of Object.entries(alarmsByPath)) {
		for (const { at, id, title, words } of alarms) {
			const key = `${path}|${id}`
			const isDue = at <= now && now - at < LATE && !rung.includes(key)
			if (isDue && window.Notification?.permission === "granted") {
				new Notification(title, { body: words, tag: key })
				rung.push(key)
				localStorage.setItem(RUNG, JSON.stringify(rung.slice(-200)))
			} else {
				// not yet, long past, rung already, or not allowed
			}
		}
	}
}

function regionOfBrowser() {
	return new Intl.Locale(navigator.language).maximize().region ?? ""
}

// a video that comes with the app lies beside the page; the page alone, opened from a disk, has none
async function ownPicture(name) {
	let letters = ""
	try {
		const response = await fetch(`${OWN_PICTURES}${name}`)
		letters = response.ok ? lettersOf(new Uint8Array(await response.arrayBuffer())) : ""
	} catch (error) {
		console.warn(error)
	}
	return letters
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
	readOwnPicture: ownPicture,
	writePicture: async (path, bytes) => {
		localStorage.setItem(`${PICTURE}${path}`, bytes)
		return true
	},
	readSetting: async (name) => localStorage.getItem(`${SETTING}${name}`) ?? "",
	writeSetting: async (name, text) => localStorage.setItem(`${SETTING}${name}`, text),
	systemFonts: async () => [],
	chooseCalendar: async () => "",
	// the app holds the alarms itself; in a browser they ring while this tab is open
	setAlarms: async (path, alarms) => {
		if (Object.keys(alarmsByPath).length === 0) {
			setInterval(ringDue, RING_EVERY)
		} else {
			// looking already
		}
		alarmsByPath[path] = alarms
		ringDue()
	},
	// a browser asks the person, and only on a press of theirs
	askForAlarms: async () => {
		if (!hasFolder && window.Notification?.permission === "default") {
			await Notification.requestPermission()
		} else {
			// answered before, or the app, which asks by itself
		}
	},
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
