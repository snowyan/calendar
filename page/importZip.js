// page/importZip.js: a zip with calendars and the pictures they name, as an AI assistant with the skill makes it, or as one
// packs one's own folder: every calendar in it, its pictures put into the folder "pictures".
import { readPart } from "../format/parts.js"
import { readCalendar } from "../format/readCalendar.js"
import { calendarText } from "./fetchCalendar.js"
import { native } from "./native.js"
import { readZip } from "./readZip.js"
import { openPicture, wholePicture } from "./takePicture.js"
import { pathBeside } from "./useCalendar.js"

const ENDING = ".calendar.md"
// what is kept as it is; any other picture is made a JPEG
const KEPT_KINDS = /\.(jpg|webp)$/i
// the Mac's own notes beside each file
const OWN_NOTES = /(^|\/)(__MACOSX\/|\._)/

function lettersOf(bytes) {
	const pieces = []
	for (let at = 0; at < bytes.length; at += 0x8000) {
		pieces.push(String.fromCharCode(...bytes.subarray(at, at + 0x8000)))
	}
	return btoa(pieces.join(""))
}

// "a/b/../c.jpg" → "a/c.jpg"
function plainPath(path) {
	return path.split("/").reduce((before, name) => {
		if (name === "..") {
			return before.slice(0, -1)
		} else {
			return name === "." || name === "" ? before : [...before, name]
		}
	}, []).join("/")
}

function pictureNames(text) {
	const calendar = readCalendar(text)
	const names = [
		...Object.values(calendar.parts).map((line) => readPart(line).picture),
		...calendar.stickers.map((sticker) => sticker.icon),
	]
	return [...new Set(names)].filter((name) => /\.(png|jpe?g|gif|webp)$/i.test(name ?? ""))
}

async function lettersOfPicture(file) {
	const bytes = await file.bytes()
	if (KEPT_KINDS.test(file.path)) {
		return lettersOf(bytes)
	} else {
		return wholePicture(await openPicture(new Blob([bytes])))
	}
}

// writes a picture into the folder "pictures" → its name there: its own, or with a number when another picture has it
async function keepPicture(folder, file) {
	const letters = await lettersOfPicture(file)
	const [, word, kind] = /([^/]*)\.([^.]*)$/.exec(file.path)
	const ending = KEPT_KINDS.test(file.path) ? kind.toLowerCase() : "jpg"
	const plain = word.replace(/[^\p{L}\p{N}_-]+/gu, "_")
	let name = ""
	for (let number = 1; name === ""; number += 1) {
		const wanted = `pictures/${plain}${number > 1 ? `_${number}` : ""}.${ending}`
		const there = await native.readPicture(pathBeside(folder, wanted))
		if (there === letters) {
			name = wanted
		} else if (there === "") {
			if (await native.writePicture(pathBeside(folder, wanted), letters)) {
				name = wanted
			} else {
				throw new Error(`${wanted} could not be saved.`)
			}
		} else {
			// another picture's name
		}
	}
	return name
}

// the text with each picture's new name in the place of the one it had
function withNames(text, names) {
	const changed = Object.keys(names).filter((name) => names[name] !== name)
	const pattern = changed.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")
	return pattern === "" ? text : text.replace(new RegExp(pattern, "g"), (name) => names[name])
}

// folder: a path in the folder of the calendars → [{ name, text }], ready to be written
export async function importZip(buffer, folder) {
	const files = readZip(buffer).filter((file) => !OWN_NOTES.test(file.path))
	const calendars = files.filter((file) => file.path.endsWith(ENDING))
	const read = []
	for (const calendar of calendars) {
		const text = calendarText(new TextDecoder().decode(await calendar.bytes()))
		const beside = calendar.path.replace(/[^/]*$/, "")
		const names = {}
		for (const name of pictureNames(text)) {
			const file = files.find((each) => each.path === plainPath(`${beside}${name}`))
			names[name] = file ? await keepPicture(folder, file) : name
		}
		read.push({ name: calendar.path.slice(beside.length, -ENDING.length), text: withNames(text, names) })
	}
	if (read.length > 0) {
		return read
	} else {
		throw new Error("There is no file that ends in .calendar.md in this zip.")
	}
}
