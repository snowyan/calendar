// page/bundled.js: the calendars that come with the app (calendars/), by country: { name, file, region, holidays: {
// 2027: rows } }.
import countries from "../calendars/countries.json"
import { readTables } from "../format/tables.js"

const FILES = import.meta.glob("../calendars/*/*.calendar.md", { query: "?raw", import: "default", eager: true })

export const BUNDLED_YEARS = [...new Set(Object.keys(FILES).map((path) => path.split("/").at(-2)))].sort()

function holidaysOf(country) {
	return Object.fromEntries(
		BUNDLED_YEARS.map((year) => {
			const text = FILES[`../calendars/${year}/${country.file}${year}.calendar.md`]
			return [year, readTables(text).holidays.rows.map((row) => ({ day: row.day, title: row.title }))]
		}),
	)
}

export const BUNDLED = countries.map((country) => ({ ...country, holidays: holidaysOf(country) }))
