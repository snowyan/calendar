// format/pages.js: leafing through a calendar, which holds its own year alone: the cover, then January to December.
import { daysAfter, monthsAfter, weekOf } from "./days.js"

// the first day of what is shown: that week's, that month's, that year's
function startOf(day, view, weekStart) {
	const starts = { week: () => weekOf(day, weekStart)[0], month: () => `${day.slice(0, 7)}-01`, year: () => `${day.slice(0, 4)}-01-01` }
	return starts[view]()
}

function moved(day, view, count) {
	const moves = {
		week: () => daysAfter(day, 7 * count),
		month: () => monthsAfter(day, count),
		year: () => monthsAfter(day, 12 * count),
	}
	return moves[view]()
}

// the day of the calendar's year to go to from day, one on (1) or back (-1); "" where the year ends. A week that reaches over the year's
// end is still one of its weeks.
export function pageAfter({ year, day, view, count, weekStart }) {
	const next = moved(day, view, count)
	const last = count > 0 ? `${year}-12-31` : `${year}-01-01`
	const inYear = next.startsWith(year) ? next : last
	return startOf(inYear, view, weekStart) === startOf(day, view, weekStart) ? "" : inYear
}
