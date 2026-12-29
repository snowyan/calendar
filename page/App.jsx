// page/App.jsx: the whole calendar: which file is open, which view and day it shows, and the dialogs over it.
import { useEffect, useState } from "react"
import { monthsAfter, today } from "../format/days.js"
import { CalendarsDialog } from "./CalendarsDialog.jsx"
import { CalendarView } from "./CalendarView.jsx"
import { monthPicture } from "./months.js"
import { changeSetting, native, readSetting } from "./native.js"
import { useCalendar } from "./useCalendar.js"

// the calendar to open: the one open last, else this year's, else any
async function firstPath() {
	const setting = await readSetting("window")
	const paths = await native.listCalendars()
	const last = setting.path ?? ""
	const isThere = last !== "" && (await native.fileStamp(last)) !== ""
	const year = today().slice(0, 4)
	return isThere ? last : (paths.find((path) => path.includes(year)) ?? paths[0] ?? "")
}

function OpenCalendar({ path, facts, onPath }) {
	const file = useCalendar(path)
	return file.calendar ? <CalendarView key={path} path={path} file={file} facts={facts} onPath={onPath} /> : null
}

export function App({ facts }) {
	const [path, setPath] = useState(undefined)
	useEffect(() => {
		firstPath().then(setPath)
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
			<main className="stage of_month" style={{ "--picture": `url("${monthPicture(today())}")` }}>
				<CalendarsDialog facts={facts} path="" onPath={open} />
			</main>
		)
	} else {
		shown = <OpenCalendar path={path} facts={facts} onPath={open} />
	}
	return shown
}

// today in the calendar of this year, else its first day
export function firstDay(year) {
	return today().startsWith(year) ? today() : monthsAfter(`${year}-01-01`, 0)
}
