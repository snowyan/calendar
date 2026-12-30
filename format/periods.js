// format/periods.js: what a sticker's day may be beside a day: a year, "2027", a month, "2027-06", or a week, "2027-W24", for what is to be
// done some time in it.
import { monthName, weekdayOf, weekNumber, weekOf } from "./days.js"

const THURSDAY = 4

// the week a day is seen in, by its Thursday, whichever weekday it starts on: "2027-W24"; a year's first days may be in "2026-W53"
export function weekPeriod(day, weekStart) {
	const thursday = weekOf(day, weekStart).find((each) => weekdayOf(each) === THURSDAY)
	return `${thursday.slice(0, 4)}-W${String(weekNumber(thursday)).padStart(2, "0")}`
}

// "2027" → "2027", "2027-06" → "June 2027", "2027-W24" → "Week 24, 2027"
export function periodWords(period) {
	const [year, part] = period.split("-")
	let words = year
	if (part?.startsWith("W")) {
		words = `Week ${Number(part.slice(1))}, ${year}`
	} else if (part) {
		words = `${monthName(period)} ${year}`
	} else {
		// the year alone
	}
	return words
}
