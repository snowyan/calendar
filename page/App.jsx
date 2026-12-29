// page/App.jsx: the whole calendar: which file is open, which view and day it shows, and the dialogs over it.
import { useEffect, useState } from "react"
import { monthsAfter, today } from "../format/days.js"
import { WelcomeDialog } from "./CalendarsDialog.jsx"
import { CalendarView } from "./CalendarView.jsx"
import { monthPictureOf } from "./months.js"
import { changeSetting, native, readSetting } from "./native.js"
import { WindowFrame } from "./WindowFrame.jsx"
import { useCalendar } from "./useCalendar.js"

// the calendar to open: the one open last, else the first; and the view it was left in
async function firstOpen() {
	const setting = await readSetting("window")
	const paths = await native.listCalendars()
	const last = setting.path ?? ""
	const isThere = last !== "" && (await native.fileStamp(last)) !== ""
	return { path: isThere ? last : (paths[0] ?? ""), view: setting.view }
}

function OpenCalendar({ path, facts, firstView, onPath }) {
	const file = useCalendar(path)
	return file.calendar ? (
		<CalendarView
			key={path}
			path={path}
			file={file}
			facts={facts}
			firstView={firstView}
			onPath={onPath}
			onView={(view) => changeSetting("window", { view })}
		/>
	) : null
}

export function App({ facts }) {
	const [path, setPath] = useState(undefined)
	const [firstView, setFirstView] = useState(undefined)
	useEffect(() => {
		firstOpen().then((found) => {
			setFirstView(found.view)
			setPath(found.path)
		})
	}, [])

	function open(next) {
		setPath(next)
		changeSetting("window", { path: next })
	}

	let shown = null
	if (path === undefined) {
		// being looked for
	} else if (path === "") {
		shown = (
			<main className="stage of_month" style={{ "--picture": `url("${monthPictureOf(today())}")` }}>
				<WelcomeDialog facts={facts} onPath={open} />
				<WindowFrame facts={facts} />
			</main>
		)
	} else {
		shown = <OpenCalendar path={path} facts={facts} firstView={firstView} onPath={open} />
	}
	return shown
}

// today in the calendar of this year, else its first day
export function firstDay(year) {
	return today().startsWith(year) ? today() : monthsAfter(`${year}-01-01`, 0)
}
