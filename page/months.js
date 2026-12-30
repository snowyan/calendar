// page/months.js: the app's own twelve pictures and its cover by their file's name, { "pictures/june.webp": its address, … }: a woman out
// for a walk, dressed for the season, everything behind her out of focus (scripts/make_months.py). Under june.mp4 stands the same one:
// it is what that video rests on. The videos themselves lie beside the program (scripts/copyVideos.js); there may be none yet.
import { monthPictureFile } from "../format/monthPictures.js"

const FILES = import.meta.glob("../calendars/pictures/*.webp", { eager: true, import: "default", query: "?inline" })

export const monthPictures = Object.fromEntries(
	Object.entries(FILES).flatMap(([file, address]) => {
		const name = file.replace("../calendars/", "")
		return [[name, address], [name.replace(".webp", ".mp4"), address]]
	}),
)

// "2027-06-15" → the address of June's picture
export function monthPictureOf(day) {
	return monthPictures[monthPictureFile(day)]
}
