// scripts/copyVideos.js: the app's own videos beside the program, or beside the page on the site. With them inside it the page would be too
// large for the Windows web view to take.
import fs from "node:fs"

export function copyVideos(folder) {
	fs.mkdirSync(folder, { recursive: true })
	for (const name of fs.readdirSync("calendars/pictures").filter((each) => each.endsWith(".mp4"))) {
		fs.copyFileSync(`calendars/pictures/${name}`, `${folder}/${name}`)
	}
}
