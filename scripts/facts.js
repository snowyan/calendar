// scripts/facts.js: the app's name, version and places, from package.json, and the files each system reads them from.
import fs from "node:fs"

const { version, repository } = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"))

export const VERSION = version
// on GitHub the repository that builds it, so its links lead to its own releases
const { GITHUB_REPOSITORY } = process.env
export const REPOSITORY = GITHUB_REPOSITORY ? `https://github.com/${GITHUB_REPOSITORY}` : repository
export const IDENTIFIER = "com.knockdata.calendar"

export function macInfo() {
	const facts = {
		CFBundleExecutable: "Calendar",
		CFBundleIdentifier: IDENTIFIER,
		CFBundleName: "Calendar",
		CFBundleDisplayName: "Calendar",
		CFBundleIconFile: "icon",
		CFBundlePackageType: "APPL",
		CFBundleShortVersionString: VERSION,
		CFBundleVersion: VERSION,
		LSMinimumSystemVersion: "12.0",
		LSApplicationCategoryType: "public.app-category.productivity",
	}
	const lines = Object.entries(facts).map(([name, value]) => `\t<key>${name}</key>\n\t<string>${value}</string>`)
	return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
${lines.join("\n")}
	<key>NSHighResolutionCapable</key>
	<true/>
</dict>
</plist>
`
}

export function windowsResources() {
	const numbers = `${VERSION.split(".").join(",")},0`
	return `1 ICON "icon/icon.ico"
1 24 "native/windows.manifest"
1 VERSIONINFO
FILEVERSION ${numbers}
PRODUCTVERSION ${numbers}
BEGIN
	BLOCK "StringFileInfo"
	BEGIN
		BLOCK "040904b0"
		BEGIN
			VALUE "CompanyName", "KnockData"
			VALUE "FileDescription", "Calendar"
			VALUE "FileVersion", "${VERSION}"
			VALUE "ProductName", "Calendar"
			VALUE "ProductVersion", "${VERSION}"
		END
	END
	BLOCK "VarFileInfo"
	BEGIN
		VALUE "Translation", 0x409, 1200
	END
END
`
}

// Windows counts in four numbers
export const WINDOWS_VERSION = `${VERSION}.0`

export function windowsManifest(architecture, publisher) {
	const values = {
		VERSION,
		ARCHITECTURE: architecture,
		PUBLISHER: publisher.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;"),
	}
	const template = fs.readFileSync(new URL("../native/AppxManifest.xml", import.meta.url), "utf8")
	return template.replace(/\{\{([A-Z_]+)\}\}/g, (all, name) => values[name])
}
