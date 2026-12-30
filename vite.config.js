// vite.config.js: the page, built from page/index.html; scripts/build.js then puts it all into one file.
import fs from "node:fs"
import { defineConfig } from "vite"
import { REPOSITORY } from "./scripts/facts.js"

export default defineConfig(({ command }) => ({
	root: "page",
	base: "./",
	define: {
		REPOSITORY: JSON.stringify(REPOSITORY),
		HAS_VIDEOS: JSON.stringify(fs.readdirSync(`${import.meta.dirname}/calendars/pictures`).some((name) => name.endsWith(".mp4"))),
		// where "pictures/june.mp4" lies as seen from the page: beside it, or in this folder while one works on it
		OWN_PICTURES: JSON.stringify(command === "serve" ? `/@fs${import.meta.dirname}/calendars/` : ""),
	},
	server: { fs: { allow: [".."] } },
	build: {
		outDir: "../build/page",
		emptyOutDir: true,
		assetsInlineLimit: 1000000,
		modulePreload: false,
		cssCodeSplit: false,
		chunkSizeWarningLimit: 1000,
	},
}))
