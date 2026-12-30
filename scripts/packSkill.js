// scripts/packSkill.js: build/calendar-skill.zip, the skill as one folder an AI assistant takes whole: SKILL.md, and the
// folder calendars with every country's calendar for 2027 and the app's own pictures; its videos end in them and are left out, they are large.
import { execSync } from "node:child_process"
import fs from "node:fs"

export function packSkill() {
	fs.rmSync("build/skill", { recursive: true, force: true })
	fs.rmSync("build/calendar-skill.zip", { force: true })
	fs.mkdirSync("build/skill/calendar", { recursive: true })
	fs.copyFileSync("skill/SKILL.md", "build/skill/calendar/SKILL.md")
	fs.cpSync("calendars", "build/skill/calendar/calendars", {
		recursive: true,
		filter: (name) => !name.endsWith(".json") && !name.endsWith(".mp4") && !name.endsWith(".DS_Store"),
	})
	execSync("zip -q -r -X ../calendar-skill.zip calendar", { cwd: "build/skill", stdio: "inherit" })
	console.log(`✓ build/calendar-skill.zip ${Math.round(fs.statSync("build/calendar-skill.zip").size / 1024)} KB`)
}
