// scripts/pack.js: build/Calendar.app into dist/Calendar-mac.dmg, signed with CODESIGN_IDENTITY and notarized with
// APPLE_API_KEY when they are there (the release workflow sets them), and build/windows-<cpu> into
// dist/Calendar-windows-<cpu>.msix for the publisher MSIX_PUBLISHER, not signed here, and the two together into
// dist/Calendar-windows.msixbundle, of which Windows takes the one for its computer. After npm run build.
import { execSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { WINDOWS_VERSION, windowsManifest } from "./facts.js"

// makeappx is in the Windows SDK; makemsix, Microsoft's open one, packs the same on a Mac or on Linux, but puts no two
// together
const KITS = "C:/Program Files (x86)/Windows Kits/10/bin"
const MAKEMSIX = process.env.MAKEMSIX ?? path.join(os.homedir(), "toolchains/msix-packaging/bin/makemsix")
// the subject Windows takes for a package without a signature (Add-AppxPackage -AllowUnsigned)
const UNSIGNED = "CN=Knock Data AB, OID.2.25.311729368913984317654407730594956997722=1"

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

function windowsPacker() {
	if (process.platform === "win32") {
		const versions = fs.readdirSync(KITS).filter((name) => fs.existsSync(`${KITS}/${name}/x64/makeappx.exe`))
		return `"${KITS}/${versions.sort().at(-1)}/x64/makeappx.exe" pack /o /d FOLDER /p PACKAGE`
	} else {
		return fs.existsSync(MAKEMSIX) ? `"${MAKEMSIX}" pack -d FOLDER -p PACKAGE` : ""
	}
}

function packWindows(name, packer) {
	const folder = `build/${name}`
	fs.cpSync("icon/windows", `${folder}/Assets`, { recursive: true })
	const manifest = windowsManifest(name.replace("windows-", ""), process.env.MSIX_PUBLISHER ?? UNSIGNED)
	fs.writeFileSync(`${folder}/AppxManifest.xml`, manifest)
	run(packer.replace("FOLDER", folder).replace("PACKAGE", `dist/Calendar-${name}.msix`))
}

// one file for both kinds of computer
function bundleWindows(packer) {
	const folder = "build/bundle"
	fs.rmSync(folder, { recursive: true, force: true })
	fs.mkdirSync(folder, { recursive: true })
	for (const name of fs.readdirSync("dist").filter((each) => each.endsWith(".msix"))) {
		fs.copyFileSync(`dist/${name}`, `${folder}/${name}`)
	}
	run(packer.replace(" pack ", ` bundle /bv ${WINDOWS_VERSION} `).replace("FOLDER", folder).replace("PACKAGE", "dist/Calendar-windows.msixbundle"))
}

fs.rmSync("dist", { recursive: true, force: true })
fs.mkdirSync("dist", { recursive: true })
if (fs.existsSync("build/Calendar.app") && process.platform === "darwin") {
	packMac()
} else {
	console.log("  no Mac app here")
}
const packer = windowsPacker()
for (const name of fs.readdirSync("build").filter((each) => /^windows-(x64|arm64)$/.test(each))) {
	if (packer) {
		packWindows(name, packer)
	} else {
		console.log(`  no makeappx and no makemsix here: ${name} is not packed`)
	}
}
if (process.platform === "win32") {
	bundleWindows(packer)
} else {
	console.log("  no makeappx here: no Calendar-windows.msixbundle")
}
if (fs.existsSync("build/calendar-skill.zip")) {
	fs.copyFileSync("build/calendar-skill.zip", "dist/calendar-skill.zip")
} else {
	console.log("  no skill here")
}
console.log(`✓ dist: ${fs.readdirSync("dist").join(", ")}`)
