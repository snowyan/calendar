// format/cards.js: a card added, changed or taken off, written into the text. A card is told by its row, so a file
// another program wrote meanwhile keeps that program's change.
import { readCalendar } from "./readCalendar.js"
import { readTables, withTable } from "./tables.js"

const NAMES = ["day", "sticker", "title", "description", "done"]
// a column of these comes with the first sticker that has something in it
const WHEN_WRITTEN = ["time", "alarm", "secondAlarm"]

function rowWith(row, changes, fields) {
	const cells = Object.entries(changes).map(([name, value]) => [fields[name], value])
	return { ...row, ...Object.fromEntries(cells) }
}

function withRows(text, change) {
	const table = readTables(text).cards ?? { names: [], rows: [] }
	const { fields } = readCalendar(text)
	const names = table.names.length > 0 ? table.names : NAMES.map((name) => fields[name])
	const rows = change(table.rows, fields)
	const used = WHEN_WRITTEN.map((name) => fields[name]).filter((name) => rows.some((row) => row[name]))
	const missing = [...NAMES.map((name) => fields[name]), ...used].filter((name) => !names.includes(name))
	const sorted = rows.toSorted((one, other) => String(one[fields.day]).localeCompare(String(other[fields.day])))
	return withTable(text, { heading: "cards", names: [...names, ...missing], rows: sorted })
}

function placeOf(rows, row) {
	const wanted = JSON.stringify(row)
	return rows.findIndex((each) => JSON.stringify(each) === wanted)
}

// changes: { day, sticker, title, description, done, time, alarm, secondAlarm }, any of them
export function withCardAdded(text, changes) {
	return withRows(text, (rows, fields) => [...rows, rowWith({}, changes, fields)])
}

export function withCardChanged(text, card, changes) {
	return withRows(text, (rows, fields) => {
		const place = placeOf(rows, card.row)
		return rows.map((row, index) => (index === place ? rowWith(row, changes, fields) : row))
	})
}

export function withoutCard(text, card) {
	return withRows(text, (rows) => {
		const place = placeOf(rows, card.row)
		return rows.filter((row, index) => index !== place)
	})
}
