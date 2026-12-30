// format/composeCalendar.js: a new calendar's text: a year, the countries whose holidays stand in it, and the
// sticker kinds, and quotes when some are given. A country: { name: "Sweden", file: "sweden", region: "SE", holidays: [{ day, title }] }.
import { colourOf } from "./colours.js"
import { edgesOf } from "./days.js"
import { monthLines } from "./monthPictures.js"
import { withQuotes } from "./quotes.js"
import { readTables, withTable, writtenTable } from "./tables.js"

// the first in red, as an almanac has it; the others told from it on white and on black
const COUNTRY_COLOURS = ["red", "#3b78ad", "#4f8a52", "#b06a1c", "#7d5bb0", "#2b8a86"]
const STICKERS = [
	{ sticker: "birthday", icon: "lucide-cake", colour: "orange" },
	{ sticker: "trip", icon: "lucide-plane", colour: "blue" },
	{ sticker: "doctor", icon: "lucide-stethoscope", colour: "red" },
	{ sticker: "school", icon: "lucide-backpack", colour: "green" },
	{ sticker: "party", icon: "lucide-party-popper", colour: "pink" },
	{ sticker: "task", icon: "lucide-pin", colour: "yellow" },
]
const CARD_NAMES = ["day", "sticker", "title", "description", "done"]

// the days of that year and those seen beside it in January and December, and the weekdays
function holidayRows(countries, year) {
	const { first, last } = edgesOf(year)
	return countries.flatMap((country) => {
		const rows = country.holidays.filter(({ day }) => /^\D/.test(day) || (day >= first && day <= last))
		return rows.map((holiday) => ({ ...holiday, country: country.name }))
	})
}

// "sweden2027" for one country, "2027" for several or none
export function calendarName(countries, year) {
	return countries.length === 1 ? `${countries[0].file}${year}` : String(year)
}

export function composeCalendar(options) {
	const { year, countries, quotes = [] } = options
	const title = countries.length === 1 ? `${countries[0].name} ${year}` : String(year)
	const colours = countries.map((country, index) => ({
		country: country.name,
		colour: COUNTRY_COLOURS[index % COUNTRY_COLOURS.length],
	}))
	const text = `---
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
    parts:
${monthLines(year)}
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
	return quotes.length > 0 ? withQuotes(text, quotes) : text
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

export function withCountryColour(text, name, colour) {
	const rows = readTables(text).countries?.rows ?? []
	const changed = rows.map((row) => (row.country === name ? { ...row, colour } : row))
	return withTable(text, { heading: "countries", names: ["country", "colour"], rows: changed })
}
