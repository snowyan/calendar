// format/alarms.js: a sticker's time, "14:30", its two alarms, "10 minutes" before it or "at time", and when each of them rings.
import { dayWords } from "./days.js"

const MINUTE = 60000
const MINUTES_IN = { minute: 1, hour: 60, day: 1440 }
// an alarm missed by less than this still rings: the computer slept, or the app was just opened
export const LATE = 10 * MINUTE

export const ALARM_CHOICES = [
	["at time", "At the Time"],
	["5 minutes", "5 Minutes Before"],
	["10 minutes", "10 Minutes Before"],
	["15 minutes", "15 Minutes Before"],
	["30 minutes", "30 Minutes Before"],
	["1 hour", "1 Hour Before"],
	["2 hours", "2 Hours Before"],
	["4 hours", "4 Hours Before"],
	["12 hours", "12 Hours Before"],
	["1 day", "1 Day Before"],
]

// "9:05" → "09:05", "" for what is no time of day
export function timeOf(text) {
	const found = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text)
	return found ? `${found[1].padStart(2, "0")}:${found[2]}` : ""
}

// "1 hour" → 60, "at time" → 0, undefined for no alarm
function minutesBefore(words) {
	const found = /^(\d+) (minute|hour|day)s?$/.exec(words)
	const count = found ? Number(found[1]) * MINUTES_IN[found[2]] : undefined
	return words === "at time" ? 0 : count
}

// every alarm still to ring at the moment now: [{ at, id, title, words }]; a finished sticker has none
export function alarmsOf(calendar, now) {
	return calendar.cards
		.filter((card) => card.time !== "" && !card.isDone)
		.flatMap((card) => {
			const title = card.title !== "" ? card.title : card.sticker
			const words = `${card.time}, ${dayWords(card.day)}`
			return [card.alarm, card.secondAlarm]
				.map(minutesBefore)
				.filter((minutes) => minutes !== undefined)
				.map((minutes) => {
					const at = new Date(`${card.day}T${card.time}`).getTime() - minutes * MINUTE
					return { at, id: `${at} ${title}`, title, words }
				})
		})
		.filter((alarm) => alarm.at > now - LATE)
}
