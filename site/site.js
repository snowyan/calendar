// site/site.js: the download for the visitor's own system stands first; the skill is copied.
const isWindows = navigator.userAgent.includes("Windows")
const $other = document.querySelector(`[data-system="${isWindows ? "mac" : "windows"}"]`)
$other.classList.remove("main")
document.querySelector(`[data-system="${isWindows ? "windows" : "mac"}"]`).after($other)

document.getElementById("copy").addEventListener("click", async (event) => {
	await navigator.clipboard.writeText(document.getElementById("skill").textContent)
	event.target.textContent = "Copied"
})
