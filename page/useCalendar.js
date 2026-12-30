// page/useCalendar.js: an open calendar's file: its text, every change written back at once, another program's
// change taken in.
import { useEffect, useRef, useState } from "react"
import { alarmsOf } from "../format/alarms.js"
import { readCalendar } from "../format/readCalendar.js"
import { readPart } from "../format/parts.js"
import { COVER, monthsOf } from "../format/monthPictures.js"
import { bytesOf } from "./letters.js"
import { photoValues } from "./look.js"
import { monthPictures } from "./months.js"
import { hasFolder, native } from "./native.js"
import { lastFrame, VIDEO_FILE, videoAddress } from "./video.js"

const LOOK_EVERY = 1500
const PICTURE_FILE = /\.(png|jpe?g|gif|webp|svg)$/i
const PICTURE_TYPES = { jpg: "jpeg", svg: "svg+xml" }

// what a text file holds: lines ended alike, no control characters a paste may bring
function withPlainEnds(text) {
	return text.replace(/\r\n/g, "\n").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
}

// "pictures/june.webp" beside a calendar's file, or a whole path as it is
export function pathBeside(path, name) {
	return /^(\/|[A-Za-z]:)/.test(name) ? name : `${path.replace(/[^/\\]*$/, "")}${name}`
}

function namedPictures(calendar) {
	const names = [
		...[COVER, ...monthsOf(calendar.year)].map((page) => photoValues(calendar, page).picture),
		...Object.values(calendar.parts).map((line) => readPart(line).picture),
		...calendar.stickers.map((sticker) => sticker.icon),
	]
	return [...new Set(names)].filter(
		(name) => (PICTURE_FILE.test(name ?? "") || VIDEO_FILE.test(name ?? "")) && calendar.pictures[name] === undefined,
	)
}

// the letters of a picture beside a calendar's file, "" for none. One of the app's own is put where the file says it is, for whatever
// else opens the file.
async function lettersBeside(path, name) {
	const file = pathBeside(path, name)
	let letters = await native.readPicture(file)
	if (letters === "" && monthPictures[name] !== undefined) {
		letters = VIDEO_FILE.test(name) ? await native.readOwnPicture(name) : monthPictures[name].split(",")[1]
		if (hasFolder && letters !== "") {
			await native.writePicture(file, letters)
		} else {
			// a browser has no folder
		}
	} else {
		// there, or somebody else's to put there
	}
	return letters
}

// the videos read so far, so one that plays keeps its address while the file beside it stays the same
const videosRead = {}

function readVideo(file, name, letters) {
	if (videosRead[file]?.letters !== letters) {
		videosRead[file] = { letters, video: videoAddress(bytesOf(letters), name) }
	} else {
		// as it was
	}
	return videosRead[file]
}

// a picture or a video beside a calendar's file, as an address the page can draw: { picture } or { video }, neither when it is not there
async function readBeside(path, name) {
	const letters = await lettersBeside(path, name)
	const kind = name.split(".").pop().toLowerCase()
	let read = {}
	if (letters === "") {
		// not there
	} else if (VIDEO_FILE.test(name)) {
		read = readVideo(pathBeside(path, name), name, letters)
	} else {
		read = { picture: `data:image/${PICTURE_TYPES[kind] ?? kind};base64,${letters}` }
	}
	return read
}

// → { text, calendar, problem, change }; change takes a function from the text to the new text
export function useCalendar(path) {
	const [shown, setShown] = useState({ text: "", calendar: undefined })
	const [problem, setProblem] = useState("")
	// by their names in the file: the pictures, and the videos
	const [beside, setBeside] = useState({ pictures: {}, videos: {} })
	const text = useRef("")
	const stamp = useRef("")
	const waiting = useRef([])
	const isSaving = useRef(false)

	function show(next) {
		text.current = next
		setShown({ text: next, calendar: readCalendar(next) })
	}

	async function read() {
		const file = await native.readFile(path)
		stamp.current = file.stamp
		show(withPlainEnds(file.text))
	}

	// one write at a time; a change made meanwhile goes with the next. A file another program changed is read again
	// first and the waiting changes made on it, so nothing of either is lost.
	async function save() {
		isSaving.current = true
		while (waiting.current.length > 0) {
			const edits = waiting.current
			waiting.current = []
			if ((await native.fileStamp(path)) === stamp.current) {
				// as we know it
			} else {
				const file = await native.readFile(path)
				show([...edits, ...waiting.current].reduce((before, edit) => edit(before), withPlainEnds(file.text)))
			}
			const written = await native.writeFile(path, text.current)
			stamp.current = written !== "" ? written : stamp.current
			setProblem(
				written !== "" ? "" : `${path} could not be saved. Check that its folder exists and the disk is not full.`,
			)
		}
		isSaving.current = false
	}

	function change(edit) {
		try {
			const next = withPlainEnds(edit(text.current))
			if (next !== text.current) {
				waiting.current.push(edit)
				show(next)
				if (isSaving.current) {
					// the save that runs takes it along
				} else {
					save()
				}
			} else {
				// nothing changed
			}
		} catch (error) {
			console.warn(error)
			setProblem(error.message)
		}
	}

	useEffect(() => {
		async function look() {
			if (!isSaving.current && (await native.fileStamp(path)) !== stamp.current && !isSaving.current) {
				await read()
			} else {
				// as it was
			}
		}
		read()
		const timer = setInterval(look, LOOK_EVERY)
		return () => clearInterval(timer)
	}, [path])

	// one after the other, the cover's first, each shown as soon as it is read; a video plays before the picture it rests on is taken from it
	const pictureNames = shown.calendar ? JSON.stringify(namedPictures(shown.calendar)) : "[]"
	useEffect(() => {
		let isWanted = true
		function put(kind, name, address) {
			setBeside((before) => ({ ...before, [kind]: { ...before[kind], [name]: address } }))
		}
		async function readNamed(name) {
			try {
				const { picture, video } = await readBeside(path, name)
				put("videos", name, video ?? "")
				if (video === undefined) {
					put("pictures", name, picture)
				} else {
					// its last frame comes
				}
				return video
			} catch (error) {
				console.warn(name, error)
				put("videos", name, "")
				return undefined
			}
		}
		async function readAll() {
			const videos = []
			for (const name of JSON.parse(pictureNames)) {
				if (isWanted) {
					videos.push([name, await readNamed(name)])
				} else {
					// another calendar was opened
				}
			}
			for (const [name, video] of videos.filter((each) => each[1] !== undefined)) {
				await readLastFrame(name, video)
			}
		}
		async function readLastFrame(name, video) {
			try {
				put("pictures", name, await lastFrame(video))
			} catch (error) {
				console.warn(name, error)
				put("videos", name, "")
			}
		}
		readAll()
		return () => {
			isWanted = false
		}
	}, [path, pictureNames])

	const alarms = shown.calendar ? JSON.stringify(alarmsOf(shown.calendar, Date.now())) : undefined
	useEffect(() => {
		if (alarms !== undefined) {
			native.setAlarms(path, JSON.parse(alarms))
		} else {
			// not read yet
		}
	}, [path, alarms])

	const calendar = shown.calendar
		? { ...shown.calendar, pictures: { ...beside.pictures, ...shown.calendar.pictures }, videos: beside.videos }
		: undefined
	return { text: shown.text, calendar, problem, change }
}
