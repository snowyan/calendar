// vite.config.js: the page, built from page/index.html; scripts/build.js then puts it all into one file.
import { defineConfig } from "vite"

export default defineConfig({
	root: "page",
	base: "./",
	server: { fs: { allow: [".."] } },
	build: {
		outDir: "../build/page",
		emptyOutDir: true,
		assetsInlineLimit: 1000000,
		modulePreload: false,
		cssCodeSplit: false,
		chunkSizeWarningLimit: 1000,
	},
})
