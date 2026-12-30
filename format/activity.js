// format/activity.js: the stickers of a year, a month or a week, laid out over its time: a bar a month, or a bar a day.
import { daysAfter, daysBetween, edgesOf, isDay, monthName, monthsAfter, WEEKDAYS, weekdayOf, weekOf } from "./days.js"
import { monthsOf } from "./monthPictures.js"

function daysFrom(first, last) {
	return Array.from({ length: daysBetween(first, last) + 1 }, (none, count) => daysAfter(first, count))
}

// a day's bar; in a month only the first and every fifth day has its number under it
function dayBar(day, view) {
	const number = Number(day.slice(8))
	const isTold = number === 1 || number % 5 === 0
	const label = view === "week" ? `${WEEKDAYS[weekdayOf(day)].slice(0, 3)} ${number}` : isTold ? String(number) : ""
	return { first: day, last: day, label }
}

function barsOf({ year, day, view, weekStart }) {
	const month = day.slice(0, 7)
	const bars = {
		year: () => monthsOf(year).map((each) => ({ first: `${each}-01`, last: `${each}-31`, label: monthName(each).slice(0, 3) })),
		month: () => daysFrom(`${month}-01`, daysAfter(monthsAfter(day, 1), -1)).map((each) => dayBar(each, view)),
		week: () => weekOf(day, weekStart).map((each) => dayBar(each, view)),
	}
	return bars[view]()
}

// where: { day, view: "year", "month" or "week", weekStart } → { first, last, bars: [{ first, last, label, cards }], cards }
export function activityOf(calendar, where) {
	const bars = barsOf({ ...where, year: calendar.year }).map((bar) => ({
		...bar,
		cards: calendar.cards.filter((card) => isDay(card.day) && card.day >= bar.first && card.day <= bar.last),
	}))
	return { first: bars[0].first, last: bars.at(-1).last, bars, cards: bars.flatMap((bar) => bar.cards) }
}

// the names of the kinds on all the days the calendar shows, those beside its year too; the most in the year first
export function kindsOfYear(calendar) {
	const { first, last } = edgesOf(calendar.year)
	const seen = calendar.cards.filter((card) => isDay(card.day) && card.day >= first && card.day <= last)
	const count = (name) => seen.filter((card) => card.sticker === name && card.day.startsWith(calendar.year)).length
	return [...new Set(seen.map((card) => card.sticker))].toSorted((one, other) => count(other) - count(one))
}
