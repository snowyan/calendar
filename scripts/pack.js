// scripts/pack.js: build/Calendar.app into dist/Calendar-mac.dmg, signed with CODESIGN_IDENTITY and notarized with
// APPLE_API_KEY when they are there (the release workflow sets them), and the Windows programs beside it. After npm
// run build.
import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

process.chdir(path.dirname(import.meta.dirname))

function run(command) {
	console.log(`  ${command}`)
	execSync(command, { stdio: "inherit" })
}

function packMac() {
	const identity = process.env.CODESIGN_IDENTITY ?? "-"
	const time = identity === "-" ? "" : "--timestamp"
	run(`codesign --force --options runtime ${time} --sign "${identity}" build/Calendar.app`)
	fs.rmSync("build/dmg", { recursive: true, force: true })
	fs.mkdirSync("build/dmg", { recursive: true })
	run("cp -R build/Calendar.app build/dmg/")
	fs.symlinkSync("/Applications", "build/dmg/Applications")
	run("hdiutil create -volname Calendar -srcfolder build/dmg -ov -format UDZO dist/Calendar-mac.dmg")
	if (process.env.APPLE_API_KEY) {
		const { APPLE_API_KEY, APPLE_API_KEY_ID, APPLE_API_ISSUER } = process.env
		const key = `--key "${APPLE_API_KEY}" --key-id "${APPLE_API_KEY_ID}" --issuer "${APPLE_API_ISSUER}"`
		run(`codesign --force --timestamp --sign "${identity}" dist/Calendar-mac.dmg`)
		run(`xcrun notarytool submit dist/Calendar-mac.dmg ${key} --wait`)
		run("xcrun stapler staple dist/Calendar-mac.dmg")
	} else {
		console.log("  no APPLE_API_KEY: not notarized")
	}
}

fs.rmSync("dist", { recursive: true, force: true })
fs.mkdirSync("dist", { recursive: true })
if (fs.existsSync("build/Calendar.app") && process.platform === "darwin") {
	packMac()
} else {
	console.log("  no Mac app here")
}
for (const name of fs.readdirSync("build").filter((each) => /^Calendar-windows-.*\.exe$/.test(each))) {
	fs.copyFileSync(`build/${name}`, `dist/${name}`)
}
if (fs.existsSync("build/calendar-skill.zip")) {
	fs.copyFileSync("build/calendar-skill.zip", "dist/calendar-skill.zip")
} else {
	console.log("  no skill here")
}
console.log(`✓ dist: ${fs.readdirSync("dist").join(", ")}`)
