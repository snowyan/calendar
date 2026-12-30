// page/look.js: how a day of an open calendar is drawn: its holidays, its cards, the photo of its month.
import { weekdayOf } from "../format/days.js"
import { BUTTONS, monthPhoto, shownPicture, TRANSPARENCY } from "../format/monthPictures.js"
import { colourOf, INK, inkGlow, inkOn, paperOf } from "../format/colours.js"
import { readPart, styleOf, valuesOn } from "../format/parts.js"
import { withoutRepeats } from "../format/holidayNames.js"
import { colourOfDay } from "../format/readCalendar.js"
import { monthPictureOf, monthPictures } from "./months.js"
import { VIDEO_FILE } from "./video.js"

const PHOTO_AREA = 33

export function holidaysOn(calendar, day) {
	return withoutRepeats(calendar.holidays.days[day] ?? [])
}

export function numberColour(calendar, day) {
	return colourOfDay(calendar.holidays, day, weekdayOf(day))
}

// the colour the person chose for normal days ("number") or for red ones ("number holiday"), "" for none
export function chosenColour(calendar, name) {
	return colourOf(readPart(calendar.parts[name]).colour)
}

// the ground of today's number, "" for the usual one
export function chosenToday(calendar) {
	return colourOf(readPart(calendar.parts["number today"]).background)
}

export function todayStyle(calendar) {
	const ground = chosenToday(calendar)
	return ground !== "" ? { backgroundColor: ground, color: inkOn(ground) } : {}
}

export function titleStyle(calendar) {
	return { ...partStyle(calendar, "title"), ...chosenStyle(chosenColour(calendar, "title")) }
}

// the calendar's own title beside its year: "Sweden 2027" beside 2027 is Sweden
export function titleWithout(calendar, year) {
	return calendar.title.replace(year, "").trim()
}

// a chosen colour as it is, with a glow round it that sets it off from any picture
export function chosenStyle(colour) {
	return colour !== "" ? { color: colour, textShadow: inkGlow(colour) } : {}
}

// red: the colour of a holiday's country, "" on a normal day
export function dayInk(calendar, red) {
	const chosen = chosenColour(calendar, red ? "number holiday" : "number")
	return { "--holiday": red || undefined, ...chosenStyle(chosen) }
}

// a holiday's name: with several countries each keeps its own colour, to tell them apart
export function holidayInk(calendar, holiday) {
	return calendar.countries.length > 1 ? { "--holiday": holiday.colour } : dayInk(calendar, holiday.colour)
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
	const paper = paperOf(sticker.colour)
	// a finished one pales, whatever its colour
	return { ...sticker, paper, ink: card.isDone ? INK : inkOn(paper) }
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

// what the file says of the photo of a page ("cover", "2027-06"), and the app's own picture where it names none
export function photoValues(calendar, page) {
	const written = { ...readPart(calendar.parts.photo), ...readPart(calendar.parts[`photo ${page}`]) }
	const values = written.picture ? written : { ...monthPhoto(page), ...written }
	return { ...values, picture: shownPicture(values) }
}

// the background of a day's month, or of the cover ("cover"), by its own line in the file, else the line for every month, else the month's own picture:
// the picture (a video's last frame), the video's address, "" for none and undefined while it
// is being read, the side it has to itself, how much of the page that is, and how transparent the calendar on it and the bar's buttons
// are, in per cent
export function photoFor(calendar, day) {
	const values = photoValues(calendar, day.slice(0, 7))
	const isNone = values.picture === "none"
	const picture = calendar.pictures[values.picture] ?? monthPictures[values.picture] ?? monthPictureOf(day)
	return {
		values,
		picture: isNone ? "none" : `url("${picture}")`,
		video: VIDEO_FILE.test(values.picture) ? calendar.videos[values.picture] : "",
		isOwn: monthPictures[values.picture] === undefined,
		place: values.place ?? "left",
		area: isNone ? 0 : Number(values.area ?? PHOTO_AREA),
		transparency: Number(values.transparency ?? TRANSPARENCY),
		buttons: Number(values.buttons ?? BUTTONS),
	}
}

// so clear that the words stand on the picture more than on the paper
const CLEAR = 50

export function isClear(share) {
	return share >= CLEAR
}

// the photo as the values its CSS reads (CalendarView.css, Toolbar.css, WidgetView.css)
export function photoStyle(photo) {
	return {
		"--button-share": `${100 - photo.buttons}%`,
		"--paper-share": `${100 - photo.transparency}%`,
		"--picture": photo.picture,
	}
}
