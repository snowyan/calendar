// page/CalendarView.jsx: an open calendar: the photo with the month's name, the bar, and one of the three views on
// the paper, the kinds of stickers under a paper clip on the photo.
import { useEffect, useRef, useState } from "react"
import { withCardAdded } from "../format/cards.js"
import { daysAfter, dayWords, monthName, monthsAfter, today } from "../format/days.js"
import { COVER } from "../format/monthPictures.js"
import { firstDay } from "./App.jsx"
import { CoverView } from "./CoverView.jsx"
import { DayPanel } from "./DayPanel.jsx"
import { KindDialog } from "./KindDialog.jsx"
import { cardsOn, holidaysOn, isClear, photoFor, photoStyle, titleStyle } from "./look.js"
import { MonthView } from "./MonthView.jsx"
import { SettingsDialog } from "./SettingsDialog.jsx"
import { StickerClip } from "./StickerClip.jsx"
import { StickerDialog } from "./StickerDialog.jsx"
import { Toolbar } from "./Toolbar.jsx"
import { WeekView } from "./WeekView.jsx"
import { useToday } from "./useToday.js"
import { firstWeekday } from "./weekStart.js"
import { useWordsOn } from "./wordsOn.js"
import { YearView } from "./YearView.jsx"
import "./CalendarView.css"

const VIEWS = { month: MonthView, week: WeekView, year: YearView }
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

// the year takes the whole window
function photoIn(photo, view) {
	return view === "year" ? { ...photo, area: 0 } : photo
}

function isTyping(event) {
	return event.target.closest("input, textarea, select") !== null
}

function Heading({ calendar, day, view }) {
	const year = view === "year" ? calendar.title : day.slice(0, 4)
	return (
		<h1 className="heading" style={titleStyle(calendar)}>
			{view === "year" ? day.slice(0, 4) : monthName(day)}
			<small>{view === "year" && year === day.slice(0, 4) ? "" : year}</small>
		</h1>
	)
}

export function CalendarView({ path, file, facts, firstView, onPath, onView }) {
	const { calendar, change, problem } = file
	const [view, setView] = useState(VIEWS[firstView] ? firstView : "month")
	const [day, setDay] = useState(firstDay(calendar.year))
	const [openDay, setOpenDay] = useState("")
	// a day with nothing on it is only chosen, no empty box opens over it
	const isDayShown = openDay !== "" && (cardsOn(calendar, openDay).length > 0 || holidaysOn(calendar, openDay).length > 0)
	// the sticker in its own box: { day, place (among that day's), isFresh }
	const [openSticker, setOpenSticker] = useState(undefined)
	const [isSetting, setIsSetting] = useState(false)
	// the clip's stickers laid out, and the box for a new kind
	const [isClipOpen, setIsClipOpen] = useState(false)
	const [isNewKind, setIsNewKind] = useState(false)
	// before its year begins the calendar lies closed
	const [isCover, setIsCover] = useState(today() < `${calendar.year}-01-01`)
	const photo = photoIn(photoFor(calendar, isCover ? COVER : day), view)
	const isNamed = photo.area >= LEAST_AREA
	const onPhoto = isNamed && photo.place === "top"
	const words = useWordsOn(photo)
	const View = VIEWS[view]
	const weekStart = firstWeekday(facts.region)

	function showDay(next, isOpen) {
		setDay(next)
		setOpenDay(isOpen ? next : "")
		setIsCover(false)
	}

	// the last of its day, and open to be written on
	function addSticker(on, kind) {
		setOpenDay("")
		setOpenSticker({ day: on, place: cardsOn(calendar, on).length, isFresh: true })
		change((text) => withCardAdded(text, { day: on, sticker: kind, title: "" }))
	}

	// among the stickers of its new day it stands as it stands in the file
	function followSticker(card, next) {
		const before = calendar.cards.slice(0, calendar.cards.indexOf(card))
		setOpenSticker({ day: next, place: before.filter((each) => each.day === next).length })
		showDay(next, isDayShown)
	}

	// a new day has come: the calendar goes on to it, to its week or its month, in the view it stands in; not under an open box
	const now = useToday()
	const seen = useRef(now)
	const isBusy = isSetting || isNewKind || isDayShown || openSticker !== undefined
	useEffect(() => {
		if (now !== seen.current && !isBusy) {
			seen.current = now
			if (now.startsWith(calendar.year)) {
				showDay(now, false)
			} else {
				// not this calendar's year
			}
		} else {
			// the same day, or once the box is closed
		}
	}, [now, isBusy])

	// the cover lies before January: on from it comes January, back from January the cover
	function move(count) {
		const next = isCover ? `${calendar.year}-01-01` : moved(day, view, count)
		if (count === 0) {
			showDay(today(), false)
		} else if (count < 0 && !isCover && day.startsWith(calendar.year) && !next.startsWith(calendar.year)) {
			setOpenDay("")
			setIsCover(true)
		} else if (count > 0 || !isCover) {
			showDay(next, false)
		} else {
			// nothing lies before the cover
		}
	}

	function showView(next) {
		setView(next)
		onView(next)
		setIsCover(false)
	}

	function showMonth(next) {
		showDay(next, false)
		showView("month")
	}

	useEffect(() => {
		function onKey(event) {
			if (event.key === "Escape" && isSetting) {
				setIsSetting(false)
			} else if (event.key === "Escape" && openSticker) {
				setOpenSticker(undefined)
			} else if (event.key === "Escape" && isNewKind) {
				setIsNewKind(false)
			} else if (event.key === "Escape" && isDayShown) {
				setOpenDay("")
			} else if (event.key === "Escape") {
				setIsClipOpen(false)
			} else if (["PageUp", "PageDown"].includes(event.key) && !isTyping(event) && !isSetting) {
				event.preventDefault()
				move(event.key === "PageUp" ? -1 : 1)
			} else {
				// the browser's own
			}
		}
		addEventListener("keydown", onKey)
		return () => removeEventListener("keydown", onKey)
	})

	const toolbar = (
		<Toolbar
			words={(isCover || onPhoto) && isClear(photo.buttons) ? words : ""}
			view={isCover ? "" : view}
			onView={showView}
			onSettings={() => setIsSetting(true)}
			onMove={move}
		/>
	)
	const heading = (
		<div className="named">
			<Heading calendar={calendar} day={day} view={view} />
			{view === "year" ? null : (
				<StickerClip
					calendar={calendar}
					day={dayWords(day)}
					isOpen={isClipOpen}
					onOpen={setIsClipOpen}
					onAdd={(kind, on = day) => addSticker(on, kind)}
					onNewKind={() => setIsNewKind(true)}
				/>
			)}
		</div>
	)
	const card = openSticker ? cardsOn(calendar, openSticker.day)[openSticker.place] : undefined
	const dialogs = (
		<>
			{isDayShown ? (
				<DayPanel
					key={openDay}
					calendar={calendar}
					change={change}
					day={openDay}
					onClose={() => setOpenDay("")}
					onSticker={(on, place) => setOpenSticker({ day: on, place })}
				/>
			) : null}
			{card ? (
				<StickerDialog
					calendar={calendar}
					card={card}
					change={change}
					isFresh={openSticker.isFresh}
					onMoved={(next) => followSticker(card, next)}
					onClose={() => setOpenSticker(undefined)}
				/>
			) : null}
			{isNewKind ? <KindDialog calendar={calendar} change={change} onClose={() => setIsNewKind(false)} /> : null}
			{isSetting ? (
				<SettingsDialog
					path={path}
					file={file}
					calendar={calendar}
					change={change}
					facts={facts}
					day={isCover ? COVER : day}
					onPath={onPath}
					onClose={() => setIsSetting(false)}
				/>
			) : null}
		</>
	)
	return isCover ? (
		<CoverView
			calendar={calendar}
			problem={problem || calendar.error}
			titleHeight={facts.titleHeight}
			toolbar={toolbar}
			onOpen={() => move(1)}
		>
			{dialogs}
		</CoverView>
	) : (
		<main
			className={`stage at_${photo.place} ${photo.area === 0 ? "whole" : ""} ${photo.isOwn ? "" : "of_month"}`}
			style={{
				...photoStyle(photo),
				"--area": photo.area,
				"--title": `${facts.titleHeight}px`,
			}}
		>
			<div className="photo_area" hidden={photo.area === 0} style={{ flexBasis: `${photo.area}%` }}>
				{isNamed ? heading : null}
				{onPhoto ? toolbar : null}
			</div>
			<section className={`paper ${view === "year" ? "soft" : ""} ${isClear(photo.transparency) ? words : ""}`}>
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
						onSticker={(on, place) => setOpenSticker({ day: on, place })}
						weekStart={weekStart}
					/>
				</div>
			</section>
			{dialogs}
		</main>
	)
}
