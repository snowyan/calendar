// format/readCalendar.js: a calendar's file, <name>.calendar.md, as the page draws it. The whole format is in
// skill/SKILL.md.
import { load } from "js-yaml"
import { timeOf } from "./alarms.js"
import { colourOf } from "./colours.js"
import { WEEKDAYS } from "./days.js"
import { readPictures } from "./pictures.js"
import { readQuotes } from "./quotes.js"
import { readTables } from "./tables.js"

const DONE = ["yes", "true", "x", "done"]
const FIRST_COLOUR = "red"

function readFront(text) {
	const found = /^---\n(.*?)\n---/s.exec(text)
	const answer = { front: {}, error: "" }
	if (found) {
		try {
			answer.front = load(found[1]) ?? {}
		} catch (error) {
			console.warn(error)
			answer.error = `The lines between the two --- cannot be read: ${error.reason ?? error.message}`
		}
	} else {
		answer.error = "The file does not start with its settings between two lines of ---"
	}
	return answer
}

// { days: { "2027-06-26": [{ title, country, colour }] }, weekdays: { 0: colour } }: whatever the table says is a
// holiday is one
function readHolidays(rows, countries) {
	const colours = Object.fromEntries(countries.map((country) => [country.name, country.colour]))
	const holidays = { days: {}, weekdays: {} }
	for (const row of rows) {
		const country = row.country ?? ""
		const colour = colours[country] ?? colourOf(FIRST_COLOUR)
		const weekday = WEEKDAYS.findIndex((name) => name.toLowerCase() === row.day?.toLowerCase())
		if (weekday >= 0) {
			holidays.weekdays[weekday] = holidays.weekdays[weekday] ?? colour
		} else {
			holidays.days[row.day] = [...(holidays.days[row.day] ?? []), { title: row.title ?? "", country, colour }]
		}
	}
	return holidays
}

// which column holds what: a stack may name its fields as it likes
function readFields(front, page) {
	const background = front.background ?? {}
	const names = Object.keys(background)
	const typeOf = (name) => String(background[name]).split(",")[0].trim()
	const texts = names.filter((name) => ["text", "note"].includes(typeOf(name)))
	const sticker = page.shows ?? "sticker"
	return {
		day: page.day ?? "day",
		time: "time",
		alarm: "alarm",
		secondAlarm: "second alarm",
		sticker,
		title: texts.includes("title") ? "title" : (texts[0] ?? "title"),
		description: texts.includes("description") ? "description" : (texts[1] ?? "description"),
		done: names.find((name) => typeOf(name) === "check") ?? "done",
		stickers:
			String(background[sticker] ?? "")
				.split(",")[1]
				?.trim() || "stickers",
	}
}

function readCard(row, fields) {
	return {
		row,
		day: row[fields.day] ?? "",
		time: timeOf(row[fields.time] ?? ""),
		alarm: row[fields.alarm] ?? "",
		secondAlarm: row[fields.secondAlarm] ?? "",
		sticker: row[fields.sticker] ?? "",
		title: row[fields.title] ?? "",
		description: row[fields.description] ?? "",
		isDone: DONE.includes(String(row[fields.done] ?? "").toLowerCase()),
	}
}

export function readCalendar(text) {
	const { front, error } = readFront(text)
	const tables = readTables(text)
	const rowsOf = (name) => tables[name]?.rows ?? []
	const pages = Array.isArray(front.pages) ? front.pages : []
	const page = pages.find((each) => each.layout === "calendar") ?? front.calendar ?? {}
	const fields = readFields(front, page)
	const countries = rowsOf("countries").map((row) => ({
		name: row.country,
		written: row.colour ?? "",
		colour: colourOf(row.colour) || colourOf(FIRST_COLOUR),
	}))
	const cards = rowsOf("cards").map((row) => readCard(row, fields))
	const firstDay = [...rowsOf("holidays").map((row) => row.day), ...cards.map((card) => card.day)].find((day) =>
		/^\d{4}-/.test(day),
	)
	return {
		error,
		title: String(front.title ?? "Calendar"),
		year: String(page.year ?? firstDay?.slice(0, 4) ?? new Date().getFullYear()),
		parts: page.parts ?? {},
		fields,
		countries,
		holidays: readHolidays(rowsOf("holidays"), countries),
		stickers: rowsOf(fields.stickers).map((row) => ({
			name: Object.values(row)[0],
			icon: row.icon ?? row.picture ?? "",
			colour: row.colour ?? "",
		})),
		cards,
		quotes: readQuotes(tables),
		pictures: readPictures(text),
	}
}

// the colour a day's number has: its first holiday's, else its weekday's, "" on a working day
export function colourOfDay(holidays, day, weekday) {
	return holidays.days[day]?.[0].colour ?? holidays.weekdays[weekday] ?? ""
}
