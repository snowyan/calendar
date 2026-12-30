// page/systemFonts.js: the names of the fonts this computer has. The app asks the system (native/platform.hh systemFonts); a browser
// tells them only where it can (Chrome, Edge) and only once the person said yes.
import { FONTS } from "../format/parts.js"
import { hasFolder, native } from "./native.js"

// thin, normal and bold as CSS counts them; a font without one is drawn in the nearest it has
const WEIGHTS = { thin: 100, normal: 400, bold: 700 }
// drawn so fine that its bold is the one that reads on a picture
const FINE = "Snell Roundhand"
const FINE_WEIGHTS = { thin: 400, normal: 700, bold: 900 }
const WIDE = "mmmmmiiilw 0123"

export const canListFonts = hasFolder || window.queryLocalFonts !== undefined
// a browser has to be asked by a press
export const asksForFonts = !hasFolder

// those read last, so that they are there at once the next time the settings open
export let knownFonts = []

export async function systemFonts() {
	const names = hasFolder ? await native.systemFonts() : (await window.queryLocalFonts()).map((face) => face.family)
	// a name with a comma or a line would break the file's line
	knownFonts = [...new Set(names)].filter((name) => !/^[.@]|[,"|]/.test(name)).sort((one, other) => one.localeCompare(other))
	return knownFonts
}

// whether the page can draw with a font: its letters are not as wide as those it would fall back to
export function isThere(family) {
	const context = document.createElement("canvas").getContext("2d")
	const widths = ["monospace", "serif"].map((other) => {
		context.font = `40px ${other}`
		const without = context.measureText(WIDE).width
		context.font = `40px "${family}", ${other}`
		return context.measureText(WIDE).width !== without
	})
	return widths.some((differs) => differs)
}

const isFineThere = isThere(FINE)

export function weightNumber(font, weight) {
	const isFine = isFineThere && (font === FINE || (FONTS[font] ?? "").startsWith(`"${FINE}"`))
	return (isFine ? FINE_WEIGHTS : WEIGHTS)[weight]
}
