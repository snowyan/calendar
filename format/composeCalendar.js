// format/composeCalendar.js: a new calendar's text: a year, the countries whose holidays stand in it, and the
// sticker kinds. A country: { name: "Sweden", file: "sweden", region: "SE", holidays: { 2027: [{ day, title }] } }.
import { colourOf } from "./colours.js"
import { monthsAfter } from "./days.js"
import { readCalendar } from "./readCalendar.js"
import { readTables, withTable, writtenTable } from "./tables.js"

// the first in red, as an almanac has it; the others told from it on white and on black
const COUNTRY_COLOURS = ["red", "#3b78ad", "#4f8a52", "#b06a1c", "#7d5bb0", "#2b8a86"]
const STICKERS = [
	{ sticker: "birthday", icon: "lucide-cake", colour: "orange" },
	{ sticker: "trip", icon: "lucide-plane", colour: "blue" },
	{ sticker: "doctor", icon: "lucide-pill", colour: "red" },
	{ sticker: "school", icon: "lucide-backpack", colour: "green" },
	{ sticker: "party", icon: "lucide-party-popper", colour: "pink" },
	{ sticker: "task", icon: "lucide-pin", colour: "yellow" },
]
const CARD_NAMES = ["day", "sticker", "title", "description", "done"]

function holidayRows(countries, year) {
	return countries.flatMap((country) => {
		return (country.holidays[year] ?? []).map((holiday) => ({ ...holiday, country: country.name }))
	})
}

// "sweden2027" for one country, "2027" for several or none
export function calendarName(countries, year) {
	return countries.length === 1 ? `${countries[0].file}${year}` : String(year)
}

export function composeCalendar(options) {
	const { year, countries } = options
	const title = countries.length === 1 ? `${countries[0].name} ${year}` : String(year)
	const colours = countries.map((country, index) => ({
		country: country.name,
		colour: COUNTRY_COLOURS[index % COUNTRY_COLOURS.length],
	}))
	return `---
stack: ${calendarName(countries, year)}
title: ${title}
background:
  day:         date, today
  sticker:     choice, stickers
  title:       text
  description: text
  done:        check
pages:
  - layout: calendar
    day: day
    shows: sticker
    year: ${year}
---

# ${title}

## countries

${writtenTable(["country", "colour"], colours)}

## holidays

${writtenTable(["day", "title", "country"], holidayRows(countries, year))}

## stickers

${writtenTable(["sticker", "icon", "colour"], STICKERS)}

## cards

${writtenTable(CARD_NAMES, [])}
`
}

// the countries changed: one that stays keeps its rows as they are, with whatever the person wrote there, and its
// colour
export function withCountries(text, options) {
	const { year, countries, colours } = options
	const tables = readTables(text)
	const names = countries.map((country) => country.name)
	const before = (tables.countries?.rows ?? []).map((row) => row.country)
	const rows = tables.holidays?.rows ?? []
	const kept = rows.filter((row) => !before.includes(row.country) || names.includes(row.country))
	const added = holidayRows(
		countries.filter((country) => !before.includes(country.name)),
		year,
	)
	const taken = names.map((name) => colourOf(colours[name]))
	const free = COUNTRY_COLOURS.filter((colour) => !taken.includes(colourOf(colour)))
	const colourRows = names.map((name) => ({
		country: name,
		colour: colours[name] || free.shift() || COUNTRY_COLOURS[0],
	}))
	const withColours = withTable(text, { heading: "countries", names: ["country", "colour"], rows: colourRows })
	const holidayNames = tables.holidays?.names ?? ["day", "title", "country"]
	return withTable(withColours, { heading: "holidays", names: holidayNames, rows: [...kept, ...added] })
}

function isBirthday(card, stickers) {
	const icon = stickers.find((sticker) => sticker.name === card.sticker)?.icon
	return card.sticker.toLowerCase() === "birthday" || icon === "lucide-cake"
}

// the same day a year on; 29 February comes as the 28th
function yearOn(day, year) {
	const last = monthsAfter(`${year}-${day.slice(5, 7)}-01`, 1)
	const wanted = `${year}-${day.slice(5)}`
	return wanted < last && Number.isFinite(Date.parse(wanted)) && !wanted.endsWith("02-29") ? wanted : `${year}-02-28`
}

// the next year's calendar: the look, the stickers and the birthdays go along, the holidays are that year's
export function nextYear(text, countries) {
	const calendar = readCalendar(text)
	const year = String(Number(calendar.year) + 1)
	const end = text.indexOf("\n---", 3)
	const title = calendar.title.replaceAll(calendar.year, year)
	const front = text.slice(0, end).replaceAll(calendar.year, year)
	const moved = `${front}${text.slice(end).replace(`# ${calendar.title}`, `# ${title}`)}`
	const weekdays = (readTables(text).holidays?.rows ?? []).filter((row) => !/^\d/.test(row.day))
	const found = calendar.countries.map((each) => countries.find((country) => country.name === each.name))
	const known = found.filter((country) => country !== undefined)
	const dated = holidayRows(known, year).filter((row) => /^\d/.test(row.day))
	const cards = readTables(text).cards ?? { names: CARD_NAMES, rows: [] }
	const birthdays = calendar.cards
		.filter((card) => isBirthday(card, calendar.stickers))
		.map((card) => ({
			...card.row,
			[calendar.fields.day]: yearOn(card.day, year),
			[calendar.fields.done]: "",
		}))
	const withHolidays = withTable(moved, {
		heading: "holidays",
		names: ["day", "title", "country"],
		rows: [...weekdays, ...dated],
	})
	return withTable(withHolidays, { heading: "cards", names: cards.names, rows: birthdays })
}
