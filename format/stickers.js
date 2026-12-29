// format/stickers.js: the kinds of stickers, a row each in the file's table of them: one added, one changed or renamed.
import { readCalendar } from "./readCalendar.js"
import { readTables, withTable } from "./tables.js"

function withRows(text, change) {
	const { stickers: heading, sticker } = readCalendar(text).fields
	const table = readTables(text)[heading] ?? { names: [sticker], rows: [] }
	const missing = ["icon", "colour"].filter((name) => !table.names.includes(name))
	return withTable(text, {
		heading,
		names: [...table.names, ...missing],
		rows: change(table.rows, table.names[0]),
	})
}

// kind: { name, icon, colour }
export function withStickerAdded(text, kind) {
	const { name, icon, colour } = kind
	return withRows(text, (rows, first) => [...rows, { [first]: name, icon, colour }])
}

// changes: { icon, colour }, either or both
export function withStickerChanged(text, name, changes) {
	return withRows(text, (rows, first) => rows.map((row) => (row[first] === name ? { ...row, ...changes } : row)))
}

// the kind and every sticker of that kind
export function withStickerRenamed(text, name, next) {
	const { sticker } = readCalendar(text).fields
	const renamed = withRows(text, (rows, first) => rows.map((row) => (row[first] === name ? { ...row, [first]: next } : row)))
	const { cards } = readTables(renamed)
	const rows = cards?.rows.map((row) => (row[sticker] === name ? { ...row, [sticker]: next } : row))
	return cards ? withTable(renamed, { heading: "cards", names: cards.names, rows }) : renamed
}
