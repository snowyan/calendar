// format/colours.js: the colours a calendar's file names, and how a day or a sticker takes them.
export const COLOURS = {
	white: "#ffffff",
	cream: "#fbf0de",
	yellow: "#f7e3a1",
	orange: "#f8cdae",
	pink: "#f5c6d3",
	red: "#c9405b",
	purple: "#d9c9ee",
	blue: "#c3d9ec",
	green: "#cddfc3",
	grey: "#948a90",
	black: "#2b2126",
}

const HEXADECIMAL = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

// "cream" → "#fbf0de", "#1a7fd4" as it is, "" for what is no colour
export function colourOf(name) {
	const given = String(name ?? "")
		.trim()
		.toLowerCase()
	const isShort = HEXADECIMAL.test(given) && given.length === 4
	const whole = isShort ? given.replace(/[0-9a-f]/g, "$&$&") : given
	return COLOURS[given] ?? (HEXADECIMAL.test(given) ? whole : "")
}

// a sticker's paper: "red" is a pale one, so the words on it stay readable
export function paperOf(name) {
	return String(name).toLowerCase() === "red" ? "#f2b8b5" : colourOf(name) || COLOURS.yellow
}
