// format/monthPictures.js: the picture of each month, a line each in the file, so one sees them there and changes them:
//
//   photo cover: picture pictures/cover.webp, buttons 100
//   photo 2027-06: picture pictures/june.webp, place left, area 33, transparency 100, buttons 100
//
// A picture may be a short video, .mp4: it plays once and stays on its last frame. They lie in the folder
// "pictures" beside the calendars; the app puts its own there.
import { monthName } from "./days.js"
import { writtenPart } from "./parts.js"

// the page before January
export const COVER = "cover"

// "June", "Cover"
export function pageName(page) {
	return page === COVER ? "Cover" : monthName(page)
}

// "webp", the picture, or "mp4", the video that rests on it: what a new calendar gets (also PICTURE in scripts/make_calendars.py)
const USUAL = "webp"

// "2027-06" → "pictures/june.webp"
export function monthPictureFile(page, kind = USUAL) {
	return `pictures/${pageName(page).toLowerCase()}.${kind}`
}

// how much of the picture shows through the calendar and through the bar's buttons, in per cent: all of it, unless the file says less
export const TRANSPARENCY = 100
export const BUTTONS = 100

// a woman walks in the left third of each month; the cover is all picture
export function monthPhoto(page) {
	const picture = monthPictureFile(page)
	return page === COVER
		? { picture, buttons: BUTTONS }
		: { picture, place: "left", area: 33, transparency: TRANSPARENCY, buttons: BUTTONS }
}

export function monthsOf(year) {
	return Array.from({ length: 12 }, (none, index) => `${year}-${String(index + 1).padStart(2, "0")}`)
}

export function monthLines(year) {
	return [COVER, ...monthsOf(year)].map((page) => `      photo ${page}: ${writtenPart(monthPhoto(page))}`).join("\n")
}
