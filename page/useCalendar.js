// page/useCalendar.js: an open calendar's file: its text, every change written back at once, another program's
// change taken in.
import { useEffect, useRef, useState } from "react"
import { alarmsOf } from "../format/alarms.js"
import { readCalendar } from "../format/readCalendar.js"
import { readPart } from "../format/parts.js"
import { monthPictures } from "./months.js"
import { hasFolder, native } from "./native.js"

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

// the pictures a file names that lie beside it, as addresses the page can draw
async function readPicturesBeside(path, calendar) {
	const names = [
		...Object.values(calendar.parts).map((line) => readPart(line).picture),
		...calendar.stickers.map((sticker) => sticker.icon),
	]
	const beside = [...new Set(names)].filter(
		(name) => PICTURE_FILE.test(name ?? "") && calendar.pictures[name] === undefined,
	)
	const read = await Promise.all(
		beside.map(async (name) => {
			const kind = name.split(".").pop().toLowerCase()
			const file = pathBeside(path, name)
			const bytes = await native.readPicture(file)
			if (bytes === "" && hasFolder && monthPictures[name] !== undefined) {
				// one of the app's own is put where the file says it is, for whatever else opens the file
				await native.writePicture(file, monthPictures[name].split(",")[1])
			} else {
				// there, or somebody else's to put there
			}
			return [name, bytes === "" ? "" : `data:image/${PICTURE_TYPES[kind] ?? kind};base64,${bytes}`]
		}),
	)
	return Object.fromEntries(read.filter((each) => each[1] !== ""))
}

// → { text, calendar, problem, change }; change takes a function from the text to the new text
export function useCalendar(path) {
	const [shown, setShown] = useState({ text: "", calendar: undefined })
	const [problem, setProblem] = useState("")
	const [beside, setBeside] = useState({})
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

	const pictureNames = shown.calendar ? JSON.stringify([shown.calendar.parts, shown.calendar.stickers]) : ""
	useEffect(() => {
		if (shown.calendar) {
			readPicturesBeside(path, shown.calendar).then(setBeside)
		} else {
			// not read yet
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
		? { ...shown.calendar, pictures: { ...beside, ...shown.calendar.pictures } }
		: undefined
	return { text: shown.text, calendar, problem, change }
}
