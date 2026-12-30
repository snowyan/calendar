// page/bundled.js: the calendars that come with the app (calendars/), by country: { name, file, region, holidays: rows }.
import countries from "../calendars/countries.json"
import quotes from "../calendars/quotes.json"
import { COVER } from "../format/monthPictures.js"
import { readTables } from "../format/tables.js"

export const YEAR = "2027"
const FILES = import.meta.glob("../calendars/*.calendar.md", { query: "?raw", import: "default", eager: true })

function holidaysOf(country) {
	const text = FILES[`../calendars/${country.file}${YEAR}.calendar.md`]
	return readTables(text).holidays.rows.map((row) => ({ day: row.day, title: row.title }))
}

// a quote for the cover and one for each month, as rows of the file
export const QUOTES = quotes.map(({ month, quote, author }) => ({ page: month === COVER ? COVER : `${YEAR}-${month}`, quote, author }))

export const BUNDLED = countries.map((country) => ({ ...country, holidays: holidaysOf(country) }))
