// page/bundled.js: the calendars that come with the app (calendars/), by country: { name, file, region, holidays: rows }.
import countries from "../calendars/countries.json"
import { readTables } from "../format/tables.js"

export const YEAR = "2027"
const FILES = import.meta.glob("../calendars/*.calendar.md", { query: "?raw", import: "default", eager: true })

function holidaysOf(country) {
	const text = FILES[`../calendars/${country.file}${YEAR}.calendar.md`]
	return readTables(text).holidays.rows.map((row) => ({ day: row.day, title: row.title }))
}

export const BUNDLED = countries.map((country) => ({ ...country, holidays: holidaysOf(country) }))
