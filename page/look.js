// page/look.js: how a day of an open calendar is drawn: its holidays, its cards, the photo of its month.
import { paperOf } from "../format/colours.js"
import { weekdayOf } from "../format/days.js"
import { photoOf, readPart, styleOf, valuesOn } from "../format/parts.js"
import { colourOfDay } from "../format/readCalendar.js"
import { monthPicture } from "./months.js"

const MONTH_AREA = 28
const PHOTO_AREA = 40
const TRANSPARENCY = 35

export function holidaysOn(calendar, day) {
	return calendar.holidays.days[day] ?? []
}

export function numberColour(calendar, day) {
	return colourOfDay(calendar.holidays, day, weekdayOf(day))
}

export function cardsOn(calendar, day) {
	return calendar.cards.filter((card) => card.day === day)
}

export function stickerOf(calendar, card) {
	const sticker = calendar.stickers.find((each) => each.name === card.sticker) ?? {
		name: card.sticker,
		icon: "",
		colour: "",
	}
	return { ...sticker, paper: paperOf(sticker.colour) }
}

export function titleOf(card) {
	return card.title !== "" ? card.title : card.sticker
}

export function partStyle(calendar, name) {
	return styleOf(readPart(calendar.parts[name]), calendar.pictures)
}

export function dayStyle(calendar, name, options) {
	const { day, isToday } = options
	const moment = { day, isToday, isHoliday: numberColour(calendar, day) !== "" }
	return styleOf(valuesOn(calendar.parts, name, moment), calendar.pictures)
}

// the background of a day's month: its picture, the side the photo has to itself, how much of the page that is, and how
// transparent the calendar on it is, both in per cent
export function photoFor(calendar, day) {
	const values = photoOf(calendar.parts, day.slice(0, 7))
	const picture = calendar.pictures[values.picture]
	return {
		values,
		picture: picture ?? monthPicture(day),
		isOwn: picture !== undefined,
		place: values.place ?? (picture ? "top" : "left"),
		area: Number(values.area ?? (picture ? PHOTO_AREA : MONTH_AREA)),
		transparency: Number(values.transparency ?? TRANSPARENCY),
	}
}
