// page/main.jsx: the page starts: the whole calendar, or the widget when the window is one.
import { createRoot } from "react-dom/client"
import { App } from "./App.jsx"
import { native } from "./native.js"
import { WidgetView } from "./WidgetView.jsx"
import "./page.css"

async function start() {
	const facts = await native.systemFacts()
	const $page = document.getElementById("page")
	createRoot($page).render(facts.isWidget ? <WidgetView /> : <App facts={facts} />)
}

start()
