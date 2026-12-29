// page/fetchCalendar.js: a calendar's text from what was pasted: a link to it, or the text itself, in a code fence
// or not.
import { readCalendar } from "../format/readCalendar.js"

const NOT_ONE = 'This is not a calendar file: it must start with --- and contain the line "layout: calendar".'

// a page of GitHub that shows a file → the file itself
function rawAddress(address) {
	return address.replace(
		/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//,
		"https://raw.githubusercontent.com/$1/",
	)
}

async function read(address) {
	const response = await fetch(rawAddress(address), { credentials: "omit" })
	if (response.ok) {
		return response.text()
	} else {
		throw new Error(`${address} answers ${response.status}`)
	}
}

// a calendar's plain text, or an error that says it is none
export function calendarText(text) {
	const start = text.search(/^---$/m)
	const plain = `${text
		.slice(Math.max(0, start))
		.replace(/\r\n/g, "\n")
		.replace(/\n```\s*(\n[\s\S]*)?$/, "")
		.trimEnd()}\n`
	const isCalendar = readCalendar(plain).error === "" && /^\s*(?:- layout: calendar|calendar:)/m.test(plain)
	if (isCalendar) {
		return plain
	} else {
		throw new Error(NOT_ONE)
	}
}

export async function fetchCalendar(given) {
	const words = given.trim()
	return calendarText(/^https:\/\/\S+$/.test(words) ? await read(words) : words)
}

export function nameOfText(text) {
	const title = /^(?:stack|title):\s*(.+)$/m.exec(text)?.[1] ?? "calendar"
	return (
		title
			.toLowerCase()
			.replace(/[^\p{L}\p{N}]+/gu, "-")
			.replace(/^-+|-+$/g, "") || "calendar"
	)
}
