// page/WindowFrame.jsx: the window has no title bar of its own: its uppermost row holds the calendar's bar, on the Mac beside the system's three
// buttons, on Windows with Close after the gear. Held where nothing else is, that row moves the window; two clicks make it as large as
// the screen and back. On Windows its uppermost pixels size it.
import { useEffect } from "react"
import { native } from "./native.js"
import "./WindowFrame.css"

// as high as the bar with the room over and under it (CalendarView.css)
const ROW = 52

function isFree(event) {
	const isTaken = event.target.closest("button, input, textarea, select, .dialog, .popup, .window_edge, [role='button']") !== null
	return event.button === 0 && event.clientY < ROW && !isTaken
}

// under an open box too: such a press does not close it
function onPointerDown(event) {
	if (isFree(event)) {
		event.stopPropagation()
	} else {
		// the page's
	}
}

function onMouseDown(event) {
	if (isFree(event)) {
		event.preventDefault()
		event.stopPropagation()
		native.windowCommand(event.detail === 2 ? "maximize" : "move")
	} else {
		// the page's
	}
}

export function WindowFrame({ facts }) {
	useEffect(() => {
		const listening = new AbortController()
		if (facts.isBrowser) {
			// the browser's window
		} else {
			addEventListener("pointerdown", onPointerDown, { capture: true, signal: listening.signal })
			addEventListener("mousedown", onMouseDown, { capture: true, signal: listening.signal })
		}
		return () => listening.abort()
	}, [])
	return facts.hasOwnFrame ? (
		<div
			className="window_edge"
			onMouseDown={(event) => {
				event.stopPropagation()
				native.windowCommand("top")
			}}
		/>
	) : null
}
