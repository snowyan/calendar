// format/parts.js: how a part of the calendar looks, a line each under "parts:" in the file's front matter:
//
//   pages:
//     - layout: calendar
//       parts:
//         day: background cream, corner 10
//         day holiday: background pink          on the holidays alone; also weekend, today, 2027-12-24
//         number: colour #2f6f8f                a normal day's number
//         number holiday: colour #d02040        a red day's
//         photo: picture lake, place top, area 40, transparency 35, buttons 50
//         photo 2027-06: picture pictures/june.webp, place left, area 33     that month alone, a file in the folder beside
//         photo 2027-08: picture none                                        or none
//         quote: font flowing, across 0, down 12                             quotes.js
import { colourOf } from "./colours.js"
import { weekdayOf } from "./days.js"

export const FONTS = {
	hand: '"Segoe Print", "Chalkboard SE", cursive',
	marker: '"Comic Sans MS", "Chalkboard SE", cursive',
	sans: "Helvetica, Arial, sans-serif",
	serif: "Georgia, serif",
	mono: "ui-monospace, Menlo, Consolas, monospace",
	rounded: 'ui-rounded, Nunito, "Segoe UI", system-ui, sans-serif',
	times: '"Times New Roman", Times, serif',
	courier: '"Courier New", Courier, monospace',
	// drawn ones, for a quote, by what the system has: the Mac's, Windows', Linux's, then the same three for Chinese
	flowing: '"Snell Roundhand", "Segoe Script", Z003, "Xingkai SC", STXingkai, "Kaiti SC", KaiTi, "AR PL UKai CN", cursive',
	chancery: '"Apple Chancery", Gabriola, Z003, "Kaiti SC", KaiTi, "AR PL UKai CN", cursive',
	brush: '"Brush Script MT", "Segoe Print", Z003, "Weibei SC", STXinwei, "Kaiti SC", KaiTi, "AR PL UKai CN", cursive',
	pen: '"Bradley Hand", "Ink Free", Z003, "HanziPen SC", "Kaiti SC", KaiTi, "AR PL UKai CN", cursive',
}

// "picture lake, room 40" → { picture: "lake", room: "40" }
export function readPart(line) {
	const pieces = String(line ?? "").match(/(?:"(?:\\.|[^"\\])*"|[^,"])+/g) ?? []
	const pairs = pieces.map((piece) => /^\s*(\S+)\s+(.*?)\s*$/s.exec(piece)).filter((found) => found !== null)
	return Object.fromEntries(
		pairs.map((found) => [found[1], found[2].replace(/^"(.*)"$/s, "$1").replace(/\\(.)/g, "$1")]),
	)
}

export function writtenPart(values) {
	const names = Object.keys(values).filter((name) => String(values[name] ?? "") !== "")
	return names
		.map((name) => `${name} ${/[,"]/.test(values[name]) ? JSON.stringify(values[name]) : values[name]}`)
		.join(", ")
}

// what holds on a day: the part's own line, then the weekend's, the holidays', today's, and that day's over them
export function valuesOn(parts, name, moment) {
	const { day, isHoliday, isToday } = moment
	const scopes = [
		"",
		[0, 6].includes(weekdayOf(day)) ? " weekend" : undefined,
		isHoliday ? " holiday" : undefined,
		isToday ? " today" : undefined,
		` ${day}`,
	]
	const [own, ...others] = scopes
		.filter((scope) => scope !== undefined)
		.map((scope) => readPart(parts[`${name}${scope}`]))
	// a red day keeps its red, whatever colour the normal days have
	const { colour, ...rest } = own
	return Object.assign({}, name === "number" && isHoliday ? rest : own, ...others)
}

function borderOf(value) {
	const [width, ...colour] = String(value).split(" ")
	return `${Number(width) || 0}px solid ${colourOf(colour.join(" ")) || "currentColor"}`
}

// the values as the page's own style; what the file does not say keeps the page's look
export function styleOf(values, pictures) {
	const style = {}
	const picture = pictures[values.picture]
	const setters = {
		background: (value) => {
			style.backgroundColor = colourOf(value) || undefined
		},
		picture: () => {
			style.background = picture ? `center / cover url("${picture}")` : undefined
		},
		border: (value) => {
			style.border = borderOf(value)
		},
		corner: (value) => {
			style.borderRadius = Number(value)
		},
		padding: (value) => {
			style.padding = Number(value)
		},
		shadow: (value) => {
			style.boxShadow = value === "yes" ? "0 2px 8px #0003" : "none"
		},
		font: (value) => {
			style.fontFamily = FONTS[value]
		},
		size: (value) => {
			style.fontSize = Number(value)
		},
		bold: (value) => {
			style.fontWeight = value === "yes" ? 700 : 400
		},
		colour: (value) => {
			style.color = colourOf(value) || undefined
		},
	}
	for (const name of Object.keys(values).filter((each) => setters[each] !== undefined)) {
		setters[name](values[name])
	}
	return style
}

function indentOf(line) {
	return line.length - line.trimStart().length
}

// where the lines deeper than a line end
function endOfBlock(lines, start, indent) {
	const after = lines.slice(start).findIndex((line) => line.trim() !== "" && indentOf(line) < indent)
	return after >= 0 ? start + after : lines.length
}

// the older way to say it, "calendar:" with its keys under it, as a page of its own
function withPages(front) {
	return front.replace(/^calendar:[ \t]*\n((?:[ \t]+.*\n?)*)/m, (all, keys) => {
		const inner = keys
			.trimEnd()
			.split("\n")
			.map((line) => `    ${line.trim()}`)
			.join("\n")
		return `pages:\n  - layout: calendar\n${inner}\n`
	})
}

function writtenLine(key, line) {
	return `${key}: ${/[#"]|: /.test(line) ? JSON.stringify(line) : line}`
}

// the text with one part's line written, or taken out when it says nothing
export function withPart(text, key, values) {
	const line = writtenPart(values)
	const end = text.indexOf("\n---", 3)
	const front = withPages(`${text.slice(4, end)}\n`).replace(/\n$/, "")
	const lines = front.split("\n")
	const page = lines.findIndex((each) => /^\s*-\s+layout:\s*calendar\b/.test(each))
	if (text.startsWith("---\n") && end > 0 && page >= 0) {
		const indent = lines[page].indexOf("layout")
		const pageEnd = endOfBlock(lines, page + 1, indent)
		const parts = lines.findIndex((each, index) => index > page && index < pageEnd && each.trim() === "parts:")
		const start = parts >= 0 ? parts + 1 : pageEnd
		const partsEnd = parts >= 0 ? Math.min(pageEnd, endOfBlock(lines, start, indent + 1)) : pageEnd
		const isOwn = (each) => each.trim().startsWith(`${key}:`)
		const present = lines.slice(start, partsEnd)
		const own = line !== "" ? [`${" ".repeat(indent + 2)}${writtenLine(key, line)}`] : []
		// in its place, else after the others
		const written = present.some(isOwn) ? present.flatMap((each) => (isOwn(each) ? own : [each])) : [...present, ...own]
		const block = written.length > 0 ? [`${" ".repeat(indent)}parts:`, ...written] : []
		const before = lines.slice(0, parts >= 0 ? parts : pageEnd)
		return `---\n${[...before, ...block, ...lines.slice(partsEnd)].join("\n")}${text.slice(end)}`
	} else {
		throw new Error("The file has no page with the layout calendar")
	}
}
