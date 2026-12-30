// page/CalendarView.jsx: an open calendar: the photo with the month's name, the bar, and one of the three views on
// the paper, the kinds of stickers under a paper clip on the photo.
import { useEffect, useRef, useState } from "react"
import { withCardAdded } from "../format/cards.js"
import { dayWords, monthName, today } from "../format/days.js"
import { COVER } from "../format/monthPictures.js"
import { pageAfter } from "../format/pages.js"
import { periodWords, weekPeriod } from "../format/periods.js"
import { firstDay } from "./App.jsx"
import { CoverView } from "./CoverView.jsx"
import { CountsDialog } from "./CountsDialog.jsx"
import { DayPanel } from "./DayPanel.jsx"
import { KindDialog } from "./KindDialog.jsx"
import { cardsOn, holidaysOn, isClear, photoFor, photoStyle, titleStyle, titleWithout } from "./look.js"
import { MonthView } from "./MonthView.jsx"
import { native } from "./native.js"
import { PeriodStickers } from "./PeriodStickers.jsx"
import { PhotoVideo, usePictureBehind } from "./PhotoVideo.jsx"
import { QuoteView } from "./QuoteView.jsx"
import { SettingsDialog } from "./SettingsDialog.jsx"
import { StickerClip } from "./StickerClip.jsx"
import { StickerDialog } from "./StickerDialog.jsx"
import { Toolbar } from "./Toolbar.jsx"
import { WeekView } from "./WeekView.jsx"
import { useToday } from "./useToday.js"
import { firstWeekday } from "./weekStart.js"
import { useWordsOn } from "./wordsOn.js"
import { WindowFrame } from "./WindowFrame.jsx"
import { YearView } from "./YearView.jsx"
import "./CalendarView.css"

const VIEWS = { month: MonthView, week: WeekView, year: YearView }
// a strip too low for the month's name: it stands in the bar then
const LEAST_AREA = 14

// the year takes the whole window
function photoIn(photo, view) {
	return view === "year" ? { ...photo, area: 0 } : photo
}

function isTyping(event) {
	return event.target.closest("input, textarea, select") !== null
}

function Heading({ calendar, day, view, onCover }) {
	const year = day.slice(0, 4)
	return (
		<h1 className="heading" style={titleStyle(calendar)}>
			{view === "year" ? (
				<button className="heading_open" title="Open the cover" onClick={onCover}>
					{year}
					<small>{titleWithout(calendar, year)}</small>
				</button>
			) : (
				<>
					{monthName(day)}
					<small>{year}</small>
				</>
			)}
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
	const [isCounting, setIsCounting] = useState(false)
	// the clip's stickers laid out, and the box for a new kind
	const [isClipOpen, setIsClipOpen] = useState(false)
	const [isNewKind, setIsNewKind] = useState(false)
	// before its year begins the calendar lies closed
	const [isCover, setIsCover] = useState(today() < `${calendar.year}-01-01`)
	const photo = photoIn(photoFor(calendar, isCover ? COVER : day), view)
	const isNamed = photo.area >= LEAST_AREA
	const onPhoto = isNamed && photo.place === "top"
	const words = useWordsOn(photo)
	const behind = { ...photo, picture: usePictureBehind(photo) }
	const View = VIEWS[view]
	const weekStart = firstWeekday(facts.region)
	// whose stickers the picture holds: on the cover the year's, beside the days the month's or the week's
	const pagePeriods = { month: day.slice(0, 7), week: weekPeriod(day, weekStart), year: undefined }
	const period = isCover ? calendar.year : pagePeriods[view]

	// the calendar goes to that day's page; it holds its own year alone
	function showDay(next) {
		if (next.startsWith(calendar.year)) {
			setDay(next)
			setOpenDay("")
			setIsCover(false)
		} else {
			// the year before or after
		}
	}

	// a day opens over the page it is seen on, also one of the month or the year beside it
	function showOpen(next) {
		setOpenDay(next)
		if (next.slice(0, 7) === day.slice(0, 7)) {
			setDay(next)
		} else {
			// the page stays
		}
	}

	// the last of its day; isWritten: open to be written on
	function addSticker(on, kind, isWritten) {
		if (isWritten) {
			setOpenDay("")
			setOpenSticker({ day: on, place: cardsOn(calendar, on).length, isFresh: true })
		} else {
			// it lies there, and a click opens it
		}
		change((text) => withCardAdded(text, { day: on, sticker: kind, title: "" }))
	}

	// among the stickers of its new day it stands as it stands in the file
	function followSticker(card, next) {
		const before = calendar.cards.slice(0, calendar.cards.indexOf(card))
		setOpenSticker({ day: next, place: before.filter((each) => each.day === next).length })
		showDay(next)
		setOpenDay(isDayShown ? next : "")
	}

	// a new day has come: the calendar goes on to it, to its week or its month, in the view it stands in; not under an open box
	const now = useToday()
	const seen = useRef(now)
	const isBusy = isSetting || isCounting || isNewKind || isDayShown || openSticker !== undefined
	useEffect(() => {
		if (now !== seen.current && !isBusy) {
			seen.current = now
			showDay(now)
		} else {
			// the same day, or once the box is closed
		}
	}, [now, isBusy])

	// where one on (1) or back (-1) leads: a day, the cover, "" for nowhere. The cover lies before January.
	function pageAt(count) {
		let next
		if (isCover) {
			next = count > 0 ? `${calendar.year}-01-01` : ""
		} else {
			next = pageAfter({ year: calendar.year, day, view, count, weekStart }) || (count < 0 ? COVER : "")
		}
		return next
	}

	function showCover() {
		setOpenDay("")
		setIsCover(true)
	}

	// count 0: today
	function move(count) {
		const next = count === 0 ? now : pageAt(count)
		if (next === COVER) {
			showCover()
		} else {
			showDay(next)
		}
	}

	function showView(next) {
		setView(next)
		onView(next)
		setIsCover(false)
	}

	function showMonth(next) {
		showDay(next)
		showView("month")
	}

	useEffect(() => {
		function onKey(event) {
			if (event.key === "Escape" && isSetting) {
				setIsSetting(false)
			} else if (event.key === "Escape" && isCounting) {
				setIsCounting(false)
			} else if (event.key === "Escape" && openSticker) {
				setOpenSticker(undefined)
			} else if (event.key === "Escape" && isNewKind) {
				setIsNewKind(false)
			} else if (event.key === "Escape" && isDayShown) {
				setOpenDay("")
			} else if (event.key === "Escape") {
				setIsClipOpen(false)
			} else if (["PageUp", "PageDown"].includes(event.key) && !isTyping(event) && !isSetting && !isCounting) {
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
			onCounts={() => setIsCounting(true)}
			onSettings={() => setIsSetting(true)}
			onMove={move}
			canMove={{ back: pageAt(-1) !== "", today: now.startsWith(calendar.year), on: pageAt(1) !== "" }}
			onClose={facts.hasOwnFrame ? native.closeWindow : undefined}
		/>
	)
	// where a click on a kind puts it
	const clicked = isCover ? period : openDay || day
	const clip = period ? (
		<StickerClip
			calendar={calendar}
			day={isCover ? period : dayWords(clicked)}
			period={periodWords(period)}
			isOpen={isClipOpen}
			onOpen={setIsClipOpen}
			onAdd={(kind, on) => addSticker(on ?? clicked, kind, on === undefined)}
			onNewKind={() => setIsNewKind(true)}
		/>
	) : null
	const stickers = period ? (
		<PeriodStickers
			calendar={calendar}
			period={period}
			change={change}
			onSticker={(on, place) => setOpenSticker({ day: on, place })}
		/>
	) : null
	// without a side for the picture the month's name takes the stickers let go on it
	const heading = (
		<div className={`named ${isNamed || !period ? "" : "drop"}`} data-day={isNamed ? undefined : period}>
			<Heading calendar={calendar} day={day} view={view} onCover={showCover} />
			{clip}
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
			{isCounting ? (
				<CountsDialog
					calendar={calendar}
					day={day}
					weekStart={weekStart}
					onDay={(next) => {
						setIsCounting(false)
						showMonth(next)
					}}
					onClose={() => setIsCounting(false)}
				/>
			) : null}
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
			<WindowFrame facts={facts} />
		</>
	)
	return isCover ? (
		<CoverView
			calendar={calendar}
			photo={behind}
			problem={problem || calendar.error}
			toolbar={toolbar}
			stickers={stickers}
			onOpen={() => move(1)}
		>
			<PhotoVideo photo={photo} />
			<QuoteView key={COVER} calendar={calendar} page={COVER} photo={photo} change={change} />
			{clip}
			{dialogs}
		</CoverView>
	) : (
		<main
			className={`stage at_${photo.place} ${photo.area === 0 ? "whole" : ""} ${photo.isOwn ? "" : "of_month"}`}
			style={{
				...photoStyle(behind),
				"--area": photo.area,
			}}
		>
			<PhotoVideo photo={photo} />
			<div className="photo_area drop" data-day={period} hidden={photo.area === 0} style={{ flexBasis: `${photo.area}%` }}>
				{isNamed ? heading : null}
				{isNamed ? stickers : null}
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
				{isNamed ? null : stickers}
				<div className="on_paper">
					<View
						file={file}
						calendar={calendar}
						day={day}
						openDay={openDay}
						onDay={(next, isOpen) => (isOpen ? showOpen(next) : showDay(next))}
						onMonth={showMonth}
						onSticker={(on, place) => setOpenSticker({ day: on, place })}
						weekStart={weekStart}
					/>
				</div>
			</section>
			{view === "year" ? null : <QuoteView key={day.slice(0, 7)} calendar={calendar} page={day} photo={photo} change={change} />}
			{dialogs}
		</main>
	)
}
