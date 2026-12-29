// scripts/buildSite.js: the landing page (site/), plain HTML with the version, the skill and the download links
// written into it, and the app itself beside it, to be tried in the browser.
import fs from "node:fs"
import { REPOSITORY, VERSION } from "./facts.js"

function escaped(text) {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
}

export function buildSite() {
	const countries = JSON.parse(fs.readFileSync("calendars/countries.json", "utf8"))
	const years = fs.readdirSync("calendars").filter((name) => /^\d{4}$/.test(name))
	const raw = `${REPOSITORY.replace("https://github.com/", "https://raw.githubusercontent.com/")}/main/calendars`
	const linkOf = (country, year) => `<a href="${raw}/${year}/${country.file}${year}.calendar.md">${year}</a>`
	const rows = countries.map(
		(country) => `<li>${country.name} ${years.map((year) => linkOf(country, year)).join(" ")}</li>`,
	)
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
	fs.copyFileSync("icon/icon.png", "build/site/icon.png")
	fs.mkdirSync("build/site/app", { recursive: true })
	fs.copyFileSync("build/calendar.html", "build/site/app/index.html")
	console.log("✓ build/site/index.html")
}
