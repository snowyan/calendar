// format/monthPictures.js: the picture of each month, a line each in the file, so one sees them there and changes them:
//
//   photo cover: picture pictures/cover.mp4, buttons 100
//   photo 2027-06: picture pictures/june.mp4, place left, area 33, transparency 100, buttons 100
//
// A picture may be a short video, .mp4: it plays once and stays on its last frame. They lie in the folder
// "pictures" beside the calendars; the app puts its own there. A line of an older file that names june.webp plays june.mp4 too, unless
// it says "still yes".
import { monthName } from "./days.js"
import { writtenPart } from "./parts.js"

// the page before January
export const COVER = "cover"

// "June", "Cover"
export function pageName(page) {
	return page === COVER ? "Cover" : monthName(page)
}

// the pages the app has a video for (calendars/pictures/*.mp4); the others have their still alone
export const VIDEOS = ["cover", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]

// "2027-06" → "pictures/june.mp4", or "pictures/june.webp" when there is no video or the still is asked for
export function monthPictureFile(page, isStill = false) {
	const word = pageName(page).toLowerCase()
	return `pictures/${word}.${VIDEOS.includes(word) && !isStill ? "mp4" : "webp"}`
}

// the picture a photo's line shows: the app's own still is its video, unless the line says "still yes"
export function shownPicture({ picture, still }) {
	const word = /^pictures\/(\w+)\.webp$/.exec(picture ?? "")?.[1]
	return VIDEOS.includes(word) && still !== "yes" ? `pictures/${word}.mp4` : picture
}

// what a photo's line says to show this very file
export function pictureValues(picture) {
	return { picture, still: shownPicture({ picture }) === picture ? "" : "yes" }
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
