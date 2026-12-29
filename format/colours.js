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

// to pick from, a row of pale ones for stickers, a row of strong ones, a row of deep ones
export const PALETTE = [
	...["#fffaf6", "#fbf0de", "#f7e3a1", "#f8cdae", "#f2b8b5", "#f5c6d3", "#d9c9ee", "#c3d9ec", "#cddfc3"],
	...["#948a90", "#c9a66b", "#e8b422", "#e8793a", "#d63c4e", "#d9548c", "#8a5cc7", "#3b82c4", "#4f9a5b"],
	...["#2b2126", "#7a5a2e", "#94700a", "#a34a18", "#a02336", "#8f2a5c", "#5a358f", "#1f4f87", "#2c6b3c"],
]

export const INK = "#3a2c34"
const BRIGHT_INK = "#fffaf6"
// at this light both inks are as easy to read
const EITHER_INK = 0.23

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

// how much light a colour gives, 0 to 1, as the contrast of two colours is reckoned from it
function lightOf(colour) {
	const [red, green, blue] = [1, 3, 5]
		.map((start) => parseInt(colour.slice(start, start + 2), 16) / 255)
		.map((share) => (share <= 0.04 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4))
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

// at this light white and black stand off a colour alike
const MIDDLE = 0.18

// the ink of words on a paper of that colour
export function inkOn(paper) {
	return lightOf(paper) < EITHER_INK ? BRIGHT_INK : INK
}

// the glow behind words of that colour: bright round dark ones, dark round bright ones
export function inkGlow(colour) {
	const glow = lightOf(colour) < MIDDLE ? "#fffaf6" : "#1c1418"
	return [1, 3, 4, 8].map((size) => `0 0 ${size}px ${glow}`).join(", ")
}
