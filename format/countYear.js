// format/countYear.js: what the Year page tells, counted from the calendar.
import { daysOfYear, weekdayOf } from "./days.js"

const MOST_LEAVE = 4
const SHOWN_BREAKS = 4

function isWeekend(day) {
	return [0, 6].includes(weekdayOf(day))
}

// the holidays of one country, as days
function holidaysOf(calendar, country) {
	return Object.keys(calendar.holidays.days).filter((day) => {
		return day.startsWith(calendar.year) && calendar.holidays.days[day].some((holiday) => holiday.country === country)
	})
}

// the free days around some days of leave: from each free day on, as far as the leave reaches
function breaksFrom(days, isFree, start) {
	const breaks = []
	const leave = []
	let end = start
	while (end < days.length && (isFree[end] || leave.length < MOST_LEAVE)) {
		if (isFree[end]) {
			// free already
		} else {
			leave.push(days[end])
		}
		if (leave.length > 0 && isFree[end] && !isFree[end + 1]) {
			breaks.push({ first: days[start], last: days[end], length: end - start + 1, leave: [...leave] })
		} else {
			// not yet the end of a free stretch
		}
		end += 1
	}
	return breaks
}

function overlaps(one, other) {
	return one.first <= other.last && other.first <= one.last
}

// where a few days of leave give the most: a plain week is 5 for 9, and what is not better than that is left out
function bestBreaks({ days, holidays, most }) {
	const isFree = days.map((day) => isWeekend(day) || holidays.includes(day))
	const starts = days.map((day, index) => index).filter((index) => isFree[index] && !isFree[index - 1])
	const found = starts
		.flatMap((start) => breaksFrom(days, isFree, start))
		.filter((each) => each.length / each.leave.length > 2)
	const worth = (each) => each.length / each.leave.length
	const chosen = []
	for (const each of found.toSorted((one, other) => worth(other) - worth(one) || other.length - one.length)) {
		if (chosen.length < most && chosen.every((other) => !overlaps(each, other))) {
			chosen.push(each)
		} else {
			// enough, or over one already chosen
		}
	}
	return chosen.toSorted((one, other) => one.first.localeCompare(other.first))
}

// the best days for leave in each of these countries, by date, each with its country's name; together about as many as in one
export function breaksOf(calendar, names) {
	const days = daysOfYear(calendar.year)
	const most = Math.max(2, Math.floor(SHOWN_BREAKS / names.length))
	return names
		.flatMap((name) =>
			bestBreaks({ days, holidays: holidaysOf(calendar, name), most }).map((each) => ({ ...each, country: name })),
		)
		.toSorted((one, other) => one.first.localeCompare(other.first))
}

export function countYear(calendar) {
	const weekdays = daysOfYear(calendar.year).filter((day) => !isWeekend(day))
	const names = calendar.countries.length > 0 ? calendar.countries.map((country) => country.name) : [""]
	const countries = names.map((name) => {
		const holidays = holidaysOf(calendar, name)
		const onWeekday = holidays.filter((day) => !isWeekend(day)).length
		return {
			name,
			workingDays: weekdays.length - onWeekday,
			holidaysOnWeekday: onWeekday,
		}
	})
	const cards = calendar.cards.filter((card) => card.day.startsWith(calendar.year))
	const kinds = [
		...new Set([...calendar.stickers.map((sticker) => sticker.name), ...cards.map((card) => card.sticker)]),
	]
	const stickers = kinds.map((name) => ({ name, count: cards.filter((card) => card.sticker === name).length }))
	return {
		countries,
		stickers: stickers.filter((sticker) => sticker.count > 0).toSorted((one, other) => other.count - one.count),
		done: cards.filter((card) => card.isDone).length,
		cards: cards.length,
	}
}
