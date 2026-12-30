// scripts/build.js: everything a person downloads, into build/:
//
//   npm run build              the page, then the app for this system (on a Mac with zig also the Windows one), then the site
//   npm run build -- page      the page alone, as one file: build/calendar.html
//   npm run build -- mac       build/Calendar.app, for both kinds of Mac
//   npm run build -- windows   build/windows-x64/ and -arm64/, what the Windows packages hold, compiled by zig, on any system
//   npm run build -- skill     build/calendar-skill.zip, the skill as a folder, with the countries and the pictures
//   npm run build -- site      build/site/, the landing page with the app to try in it, and the skill
import { exec, execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { promisify } from "node:util"
import { buildSite } from "./buildSite.js"
import { copyVideos } from "./copyVideos.js"
import { packSkill } from "./packSkill.js"
import { macInfo, windowsResources } from "./facts.js"

const WINDOWS = [
	["x64", "x86_64-windows-gnu"],
	["arm64", "aarch64-windows-gnu"],
]
const WINDOWS_LIBRARIES = [
	"ole32",
	"oleaut32",
	"shell32",
	"shlwapi",
	"user32",
	"version",
	"advapi32",
	"dwmapi",
	"dwrite",
	"comctl32",
	"comdlg32",
	"uuid",
	"api-ms-win-core-winrt-l1-1-0",
	"api-ms-win-core-winrt-string-l1-1-0",
]

const started = promisify(exec)

process.chdir(path.dirname(import.meta.dirname))

function run(command) {
	console.log(`  ${command}`)
	execSync(command, { stdio: "inherit" })
}

// for the compilers, which run beside each other
async function compile(command) {
	console.log(`  ${command}`)
	const { stderr } = await started(command)
	process.stderr.write(stderr)
}

function done(file) {
	console.log(`✓ ${file} ${Math.round(fs.statSync(file).size / 1024)} KB`)
}

// the page with its style and its script inside it: nothing to load, nothing to serve
function buildPage() {
	run("npx vite build --config vite.config.js --logLevel warn")
	const read = (folder, name) => fs.readFileSync(path.join("build/page", folder, name), "utf8")
	const named = (ending) => fs.readdirSync("build/page/assets").find((name) => name.endsWith(ending))
	const script = read("assets", named(".js")).replaceAll("</script", "<\\/script")
	const page = read("", "index.html")
		.replace(/\s*<script type="module"[^>]*><\/script>/, "")
		.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${read("assets", named(".css"))}</style>`)
		.replace("</body>", () => `<script type="module">${script}</script>\n\t</body>`)
	if (page.includes("M20 21v-8")) {
		fs.writeFileSync("build/calendar.html", page)
	} else {
		throw new Error("the icons are not in the page: page/icons.js finds none of its files")
	}
	const bytes = [...Buffer.from(page)].join(",").replace(/(.{1,4000}),/g, "$1,\n")
	fs.writeFileSync("build/page.h", `static const unsigned char PAGE[] = {\n${bytes}\n};\n`)
	done("build/calendar.html")
}

async function buildMac() {
	const app = "build/Calendar.app"
	fs.rmSync(app, { recursive: true, force: true })
	fs.mkdirSync(`${app}/Contents/MacOS`, { recursive: true })
	fs.mkdirSync(`${app}/Contents/Resources`, { recursive: true })
	fs.writeFileSync(`${app}/Contents/Info.plist`, macInfo())
	fs.copyFileSync("icon/icon.icns", `${app}/Contents/Resources/icon.icns`)
	copyVideos(`${app}/Contents/Resources/pictures`)
	const program = `${app}/Contents/MacOS/Calendar`
	await compile(
		[
			"/usr/bin/clang++ -std=c++17 -Os -Wno-deprecated-literal-operator -fobjc-arc -arch arm64 -arch x86_64",
			"-mmacosx-version-min=12.0 -I. -Inative",
			"-x objective-c++ native/mac.mm -x c++ native/main.cc",
			`-framework Cocoa -framework WebKit -framework UserNotifications -Wl,-dead_strip -o ${program}`,
		].join(" "),
	)
	run(`strip -x ${program}`)
	run(`codesign --force --sign - ${app}`)
	done(program)
}

async function buildWindows() {
	fs.writeFileSync("build/windows.rc", windowsResources())
	await Promise.all(
		WINDOWS.map(async ([name, target]) => {
			const folder = `build/windows-${name}`
			fs.rmSync(folder, { recursive: true, force: true })
			fs.mkdirSync(folder, { recursive: true })
			copyVideos(`${folder}/pictures`)
			const program = `${folder}/Calendar.exe`
			const widget = `${folder}/CalendarWidget.exe`
			const compiler = `zig c++ -target ${target} -std=c++17 -Os -s -w -I. -Inative -Inative/webview`
			await compile(
				[
					compiler,
					`native/windows.cc native/startup.cc native/main.cc build/windows.rc -o ${program} -Wl,--subsystem,windows`,
					...WINDOWS_LIBRARIES.map((library) => `-l${library}`),
				].join(" "),
			)
			await compile(`${compiler} native/widget.cc build/windows.rc -o ${widget} -Wl,--subsystem,windows`)
			done(program)
			done(widget)
		}),
	)
}

function hasZig() {
	try {
		execSync("zig version", { stdio: "ignore" })
		return true
	} catch (error) {
		console.warn(`no Windows build: zig is not there (${error.message})`)
		return false
	}
}

// what waits for nothing but the page is built at the same time
const PARTS = { page: buildPage, mac: buildMac, windows: buildWindows, skill: packSkill, site: buildSite }
const wanted = process.argv.slice(2)
const all = ["page", process.platform === "darwin" ? "mac" : "", hasZig() ? "windows" : "", "site"].filter(
	(name) => name !== "",
)
const names = wanted.length > 0 ? wanted : all

fs.mkdirSync("build", { recursive: true })
if (names.includes("page")) {
	buildPage()
} else {
	// built before
}
await Promise.all(names.filter((name) => name !== "page").map((name) => PARTS[name]()))
