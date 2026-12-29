// page/CalendarView.jsx: an open calendar: the photo with the month's name, the bar, and one of the four views on
// the paper.
import { useEffect, useState } from "react"
import { nextYear } from "../format/composeCalendar.js"
import { daysAfter, monthName, monthsAfter, today } from "../format/days.js"
import { firstDay } from "./App.jsx"
import { BUNDLED } from "./bundled.js"
import { CalendarsDialog } from "./CalendarsDialog.jsx"
import { CountriesDialog } from "./CountriesDialog.jsx"
import { DayPanel } from "./DayPanel.jsx"
import { partStyle, photoFor } from "./look.js"
import { MonthView } from "./MonthView.jsx"
import { native } from "./native.js"
import { PhotoDialog } from "./PhotoDialog.jsx"
import { TextView } from "./TextView.jsx"
import { Toolbar } from "./Toolbar.jsx"
import { WeekView } from "./WeekView.jsx"
import { firstWeekday } from "./weekStart.js"
import { WidgetDialog } from "./WidgetDialog.jsx"
import { YearView } from "./YearView.jsx"
import "./CalendarView.css"

const VIEWS = { month: MonthView, week: WeekView, year: YearView, text: TextView }
// a strip too low for the month's name: it stands in the bar then
const LEAST_AREA = 14

function moved(day, view, count) {
	let next
	if (view === "week") {
		next = daysAfter(day, 7 * count)
	} else if (view === "year") {
		next = monthsAfter(day, 12 * count)
	} else {
		next = monthsAfter(day, count)
	}
	return next
}

// the year and the text need the height: the photo leaves them more of it
function photoIn(photo, view) {
	const isLow = ["year", "text"].includes(view) && ["top", "bottom"].includes(photo.place)
	return isLow ? { ...photo, area: Math.min(photo.area, LEAST_AREA) } : photo
}

function isTyping(event) {
	return event.target.closest("input, textarea, select") !== null
}

// the next year's calendar, made when it is not there yet
function OtherYear({ path, file, day, onPath }) {
	const { calendar, text } = file
	const next = String(Number(calendar.year) + 1)
	const nextPath = path.replace(/[^/\\]*$/, (name) =>
		name.includes(calendar.year) ? name.replaceAll(calendar.year, next) : `${next}.calendar.md`,
	)
	async function start() {
		if ((await native.fileStamp(nextPath)) === "") {
			await native.writeFile(nextPath, nextYear(text, BUNDLED))
		} else {
			// there already
		}
		onPath(nextPath)
	}
	return day.slice(0, 4) === next ? (
		<button
			className="button start_year"
			onClick={start}
			title={`Creates ${next} with its holidays, your design and your birthdays`}
		>
			Open {next}
		</button>
	) : null
}

function Heading({ calendar, day, view }) {
	const year = view === "year" ? calendar.title : day.slice(0, 4)
	return (
		<h1 className="heading" style={partStyle(calendar, "title")}>
			{view === "year" ? day.slice(0, 4) : monthName(day)}
			<small>{view === "year" && year === day.slice(0, 4) ? "" : year}</small>
		</h1>
	)
}

export function CalendarView({ path, file, facts, onPath }) {
	const { calendar, change, problem } = file
	const [view, setView] = useState("month")
	const [day, setDay] = useState(firstDay(calendar.year))
	const [openDay, setOpenDay] = useState("")
	const [dialog, setDialog] = useState("")
	const photo = photoIn(photoFor(calendar, day), view)
	const isNamed = photo.area >= LEAST_AREA
	const View = VIEWS[view]
	const weekStart = firstWeekday(facts.region)

	function showDay(next, isOpen) {
		setDay(next)
		setOpenDay(isOpen ? next : "")
	}

	function showMonth(next) {
		showDay(next, false)
		setView("month")
	}

	useEffect(() => {
		function onKey(event) {
			if (event.key === "Escape" && dialog !== "") {
				setDialog("")
			} else if (event.key === "Escape") {
				setOpenDay("")
			} else if (["PageUp", "PageDown"].includes(event.key) && !isTyping(event) && dialog === "") {
				event.preventDefault()
				showDay(moved(day, view, event.key === "PageUp" ? -1 : 1), false)
			} else {
				// the browser's own
			}
		}
		addEventListener("keydown", onKey)
		return () => removeEventListener("keydown", onKey)
	})

	const toolbar = (
		<Toolbar
			view={view}
			onView={setView}
			onDialog={setDialog}
			isBrowser={facts.isBrowser}
			onMove={(count) => showDay(count === 0 ? today() : moved(day, view, count), false)}
		>
			<OtherYear path={path} file={file} day={day} onPath={onPath} />
		</Toolbar>
	)
	const heading = <Heading calendar={calendar} day={day} view={view} />
	const onPhoto = isNamed && photo.place === "top"
	return (
		<main
			className={`stage at_${photo.place} ${photo.isOwn ? "" : "of_month"}`}
			style={{
				"--picture": `url("${photo.picture}")`,
				"--paper-share": `${100 - photo.transparency}%`,
				"--title": `${facts.titleHeight}px`,
			}}
		>
			<div className="photo_area" style={{ flexBasis: `${photo.area}%` }}>
				{isNamed ? heading : null}
				{onPhoto ? toolbar : null}
			</div>
			<section className="paper">
				{onPhoto ? null : (
					<header className="bar">
						{isNamed ? <span /> : heading}
						{toolbar}
					</header>
				)}
				{problem !== "" || calendar.error !== "" ? (
					<p className="problem" role="alert">
						{problem || calendar.error}
					</p>
				) : null}
				<div className="on_paper">
					<View
						file={file}
						calendar={calendar}
						day={day}
						openDay={openDay}
						onDay={showDay}
						onMonth={showMonth}
						weekStart={weekStart}
					/>
					{openDay !== "" ? (
						<DayPanel key={openDay} calendar={calendar} change={change} day={openDay} onDay={showDay} />
					) : null}
				</div>
			</section>
			{dialog === "photo" ? (
				<PhotoDialog calendar={calendar} change={change} day={day} onClose={() => setDialog("")} />
			) : null}
			{dialog === "countries" ? (
				<CountriesDialog calendar={calendar} change={change} facts={facts} onClose={() => setDialog("")} />
			) : null}
			{dialog === "widget" ? <WidgetDialog facts={facts} onClose={() => setDialog("")} /> : null}
			{dialog === "calendars" ? (
				<CalendarsDialog facts={facts} path={path} onPath={onPath} onClose={() => setDialog("")} />
			) : null}
		</main>
	)
}
