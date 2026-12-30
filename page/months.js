// page/months.js: the app's own twelve pictures and its cover by their file's name, { "pictures/june.webp": its address, … }: a woman out
// for a walk, dressed for the season, everything behind her out of focus (scripts/make_months.py).
import { monthPictureFile } from "../format/monthPictures.js"

const FILES = import.meta.glob("../calendars/pictures/*.webp", { eager: true, import: "default", query: "?inline" })

export const monthPictures = Object.fromEntries(
	Object.entries(FILES).map(([file, address]) => [file.replace("../calendars/", ""), address]),
)

// "2027-06-15" → the address of June's picture
export function monthPictureOf(day) {
	return monthPictures[monthPictureFile(day)]
}
