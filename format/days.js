// format/days.js: days as text, "2027-06-26", and what is counted from them. A weekday is 0 for Sunday to 6 for
// Saturday.
const DAY_LENGTH = 86400000

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
export const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
]

function dateOf(day) {
	return new Date(`${day}T00:00:00Z`)
}

function dayOf(date) {
	return date.toISOString().slice(0, 10)
}

export function today() {
	const now = new Date()
	return dayOf(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())))
}

export function isDay(text) {
	return /^\d{4}-\d{2}-\d{2}$/.test(text) && Number.isFinite(dateOf(text).getTime()) && dayOf(dateOf(text)) === text
}

export function daysAfter(day, count) {
	return dayOf(new Date(dateOf(day).getTime() + count * DAY_LENGTH))
}

export function daysBetween(first, last) {
	return Math.round((dateOf(last) - dateOf(first)) / DAY_LENGTH)
}

// moved by months, to the first of that month
export function monthsAfter(day, count) {
	return dayOf(new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1 + count, 1)))
}

export function weekdayOf(day) {
	return dateOf(day).getUTCDay()
}

export function monthName(day) {
	return MONTHS[Number(day.slice(5, 7)) - 1]
}

// "Tuesday 15 June"
export function dayWords(day) {
	return `${WEEKDAYS[weekdayOf(day)]} ${Number(day.slice(8))} ${monthName(day)}`
}

// the seven days of a day's week, from the weekday a week starts on
export function weekOf(day, firstWeekday) {
	const start = daysAfter(day, -((weekdayOf(day) - firstWeekday + 7) % 7))
	return [0, 1, 2, 3, 4, 5, 6].map((count) => daysAfter(start, count))
}

// the weeks a day's month lies in, the days of the months beside it too
export function weeksOf(day, firstWeekday) {
	const month = day.slice(0, 7)
	const weeks = []
	let week = weekOf(`${month}-01`, firstWeekday)
	while (week[0].slice(0, 7) <= month) {
		weeks.push(week)
		week = weekOf(daysAfter(week[0], 7), firstWeekday)
	}
	return weeks
}

// as ISO 8601 counts them: week 1 holds the year's first Thursday
export function weekNumber(day) {
	const thursday = weekOf(day, 1)[3]
	return Math.floor(daysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1
}

// the first and the last day seen in a year's January and December, whichever weekday a week starts on: { first, last }
export function edgesOf(year) {
	const starts = [0, 1].map((firstWeekday) => weekOf(`${year}-01-01`, firstWeekday)[0])
	const ends = [0, 1].map((firstWeekday) => weekOf(`${year}-12-31`, firstWeekday)[6])
	return { first: starts.toSorted()[0], last: ends.toSorted()[1] }
}

export function daysOfYear(year) {
	const first = `${year}-01-01`
	return Array.from({ length: daysBetween(first, `${Number(year) + 1}-01-01`) }, (none, count) =>
		daysAfter(first, count),
	)
}
