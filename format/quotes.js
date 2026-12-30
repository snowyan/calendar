// format/quotes.js: a sentence on the cover and on each month, a row each in the file; none, and nothing is shown:
//
//   ## quotes
//
//   | page    | quote                                                      | author              |
//   |---------|------------------------------------------------------------|---------------------|
//   | cover   | Only thoughts we have walked to are worth anything.        | Friedrich Nietzsche |
//   | 2027-01 | Amor fati: let that henceforth be my love!                 | Friedrich Nietzsche |
//
// How they look is a part's line (parts.js): "quote" for the months, "quote cover" over it for the cover. across and down say where it
// stands, in per cent of the room there is: 0 and 0 the upper left corner, 100 and 100 the lower right one.
//
//   quote: font flowing, weight bold, size large, across 0, down 12
//   quote cover: across 4, down 30
//
// font is one of the drawn ones (QUOTE_FONTS) or the name of any font the computer has, "font Hoefler Text"; where it is missing the
// first of ours stands in for it, and the name stays in the file. weight is thin,
// normal or bold, size small, medium or large.
import { COVER } from "./monthPictures.js"
import { FONTS, readPart, withPart } from "./parts.js"
import { readTables, withTable } from "./tables.js"

const HEADING = "quotes"
const NAMES = ["page", "quote", "author"]
// drawn letters of the system's own (parts.js FONTS), the first until another is chosen
export const QUOTE_FONTS = ["flowing", "chancery", "brush", "pen"]
// behind her head on a month, on the sky on the cover: the upper left corner of both
export const QUOTE_WEIGHTS = ["thin", "normal", "bold"]
export const QUOTE_SIZES = { small: 0.75, medium: 1, large: 1.4 }
// a corner of the side the photo has to itself
const PLACE = { across: 0, down: 0 }
const SIDES = { right: { across: 100 }, bottom: { down: 100 } }

// "2027-06-15" → { words, author }, undefined for none
export function quoteOf(calendar, page) {
	const found = calendar.quotes.find((quote) => quote.page === (page === COVER ? COVER : page.slice(0, 7)))
	return found?.words ? found : undefined
}

export function readQuotes(tables) {
	return (tables[HEADING]?.rows ?? []).map((row) => ({ page: row.page ?? "", words: row.quote ?? "", author: row.author ?? "" }))
}

// how the quote of a page looks: the values of its line, its place, its font, its weight and its size always given; side: where the month's photo is seen alone
export function quoteLook(parts, page, side) {
	const shared = { font: QUOTE_FONTS[0], weight: "normal", size: "medium", ...PLACE, ...SIDES[side], ...readPart(parts.quote) }
	return page === COVER ? { ...shared, ...PLACE, ...readPart(parts[`quote ${COVER}`]) } : shared
}

// the cover has a place of its own, the months share one, as they do the photo's side
export function withQuotePlace(text, parts, page, place) {
	const key = page === COVER ? `quote ${COVER}` : "quote"
	return withPart(text, key, { ...readPart(parts[key]), ...place })
}

// { font, weight, size }: how all of them are drawn
export function withQuoteLook(text, parts, changes) {
	return withPart(text, "quote", { ...readPart(parts.quote), ...changes })
}

// how they are drawn and where they stand as at first: the lines keep the rest
export function withoutQuoteLook(text, parts) {
	const { font, weight, size, across, down, ...shared } = readPart(parts.quote)
	const { across: coverAcross, down: coverDown, ...cover } = readPart(parts[`quote ${COVER}`])
	return withPart(withPart(text, "quote", shared), `quote ${COVER}`, cover)
}

export function quoteFamily(font) {
	return FONTS[font] ?? `"${font.replace(/["\\]/g, "")}", ${FONTS[QUOTE_FONTS[0]]}`
}

// the cover before the months
function byPage(one, other) {
	const place = (row) => (row.page === COVER ? "" : row.page)
	return place(one).localeCompare(place(other))
}

// a page's words or author changed; a row without words is none
export function withQuote(text, page, changes) {
	const table = readTables(text)[HEADING]
	const rows = table?.rows ?? []
	const before = rows.find((row) => row.page === page) ?? { page, quote: "", author: "" }
	const others = rows.filter((row) => row.page !== page)
	const written = [...others, { ...before, ...changes }].filter((row) => `${row.quote}${row.author}`.trim() !== "")
	return withTable(text, { heading: HEADING, names: table?.names ?? NAMES, rows: written.sort(byPage) })
}

// all of them: [{ page, quote, author }], [] for none
export function withQuotes(text, rows) {
	return withTable(text, { heading: HEADING, names: NAMES, rows })
}
