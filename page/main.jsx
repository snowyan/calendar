// page/main.jsx: the page starts: the whole calendar, or the widget when the window is one.
import { createRoot } from "react-dom/client"
import { App } from "./App.jsx"
import { native } from "./native.js"
import { WidgetView } from "./WidgetView.jsx"
import "./page.css"

// the web view's own menu (Refresh, Save As, Print) is a browser's, not this app's; a field keeps its Cut, Copy and Paste
function onContextMenu(event) {
	if (event.target.closest("input, textarea") === null) {
		event.preventDefault()
	} else {
		// the field's
	}
}

async function start() {
	const facts = await native.systemFacts()
	addEventListener("contextmenu", onContextMenu)
	// the corner at the top left that the Mac's three buttons take
	document.documentElement.style.setProperty("--title", `${facts.titleHeight}px`)
	document.documentElement.style.setProperty("--title-side", facts.titleHeight > 0 ? "84px" : "0px")
	const $page = document.getElementById("page")
	createRoot($page).render(facts.isWidget ? <WidgetView /> : <App facts={facts} />)
}

start()
