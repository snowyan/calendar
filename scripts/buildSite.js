// scripts/buildSite.js: the landing page (site/), plain HTML with the version, the skill and the download links
// written into it, and the app itself beside it, to be tried in the browser.
import fs from "node:fs"
import { REPOSITORY, VERSION } from "./facts.js"
import { packSkill } from "./packSkill.js"
import { copyVideos } from "./copyVideos.js"

function escaped(text) {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
}

export function buildSite() {
	const countries = JSON.parse(fs.readFileSync("calendars/countries.json", "utf8"))
	const raw = `${REPOSITORY.replace("https://github.com/", "https://raw.githubusercontent.com/")}/main/calendars`
	const rows = countries.map((country) => `<li><a href="${raw}/${country.file}2027.calendar.md">${country.name}</a></li>`)
	const values = {
		VERSION,
		REPOSITORY,
		DOWNLOAD: `${REPOSITORY}/releases/latest/download`,
		COUNTRIES: rows.join("\n\t\t\t\t"),
		COUNTRY_COUNT: String(countries.length),
		SKILL: escaped(fs.readFileSync("skill/SKILL.md", "utf8")),
	}
	fs.rmSync("build/site", { recursive: true, force: true })
	fs.cpSync("site", "build/site", { recursive: true })
	const page = fs.readFileSync("site/index.html", "utf8").replace(/\{\{([A-Z_]+)\}\}/g, (all, name) => values[name])
	fs.writeFileSync("build/site/index.html", page)
	packSkill()
	fs.copyFileSync("build/calendar-skill.zip", "build/site/calendar-skill.zip")
	fs.copyFileSync("icon/icon.png", "build/site/icon.png")
	fs.mkdirSync("build/site/app", { recursive: true })
	fs.copyFileSync("build/calendar.html", "build/site/app/index.html")
	copyVideos("build/site/app/pictures")
	console.log("✓ build/site/index.html")
}
