// page/WidgetView.jsx: the widget: today on the photo, the month, what comes next. Held it moves, clicked it opens
// the calendar, the other button of the mouse shows its sizes.
import { useEffect, useRef, useState } from "react"
import { daysAfter, daysBetween, isDay, monthName, WEEKDAYS, weekdayOf } from "../format/days.js"
import { Icon, StickerIcon } from "./Icon.jsx"
import { holidaysOn, isClear, numberColour, photoFor, photoStyle, stickerOf, titleOf } from "./look.js"
import { monthPictureOf } from "./months.js"
import { changeSetting, native, readSetting } from "./native.js"
import { SmallMonth } from "./SmallMonth.jsx"
import { useCalendar } from "./useCalendar.js"
import { useToday } from "./useToday.js"
import { FIRST_SIZE, SIZES } from "./widgetSizes.js"
import { firstWeekday } from "./weekStart.js"
import { useWordsOn } from "./wordsOn.js"
import "./WidgetView.css"

const LOOK_EVERY = 1500
// how long a widget just shown lies on top of the other windows, before it goes under them
const IN_FRONT = 5000
const MOVED = 4
const AHEAD = 60
const SHOWN = { small: 0, medium: 2, large: 4 }

function awayWords(today, day) {
	const count = daysBetween(today, day)
	return count === 0
		? "Today"
		: count === 1
			? "Tomorrow"
			: count < 7
				? WEEKDAYS[weekdayOf(day)]
				: `${Number(day.slice(8))} ${monthName(day).slice(0, 3)}`
}

// the next stickers not done, and the next holidays, in the order of their days
function comingUp(calendar, today) {
	const cards = calendar.cards
		.filter((card) => !card.isDone && isDay(card.day) && card.day >= today)
		.map((card) => {
			const { icon, paper, ink } = stickerOf(calendar, card)
			return { day: card.day, title: titleOf(card), icon, paper, ink }
		})
	const holidays = Array.from({ length: AHEAD }, (none, index) => daysAfter(today, index)).flatMap((day) => {
		return holidaysOn(calendar, day)
			.filter((holiday) => holiday.title !== "")
			.map(({ title, colour }) => ({ day, title, colour }))
	})
	return [...cards, ...holidays].toSorted((one, other) => one.day.localeCompare(other.day))
}

function Coming({ calendar, today, coming }) {
	return (
		<div className="coming" style={{ backgroundColor: coming.paper, color: coming.ink }}>
			{coming.paper ? (
				<StickerIcon icon={coming.icon} pictures={calendar.pictures} />
			) : (
				<i style={{ backgroundColor: coming.colour }} />
			)}
			<b>{awayWords(today, coming.day)}</b> <span>{coming.title}</span>
		</div>
	)
}

function Sizes({ size, onSize, onClose }) {
	return (
		<div className="sizes" onPointerDown={(event) => event.stopPropagation()}>
			{Object.entries(SIZES).map(([name, { label }]) => (
				<button key={name} className="button" aria-pressed={name === size} onClick={() => onSize(name)}>
					{label}
				</button>
			))}
			<button className="button" onClick={onClose}>
				<Icon name="x" /> Close
			</button>
		</div>
	)
}

// the widget held by the pointer follows it; a press that did not move is a click
function useHold(onClick) {
	const held = useRef(undefined)
	function onPointerDown(event) {
		if (event.button === 0) {
			event.currentTarget.setPointerCapture(event.pointerId)
			held.current = { x: event.screenX, y: event.screenY, isMoved: false }
			native.startMove()
		} else {
			// the other button: the sizes
		}
	}
	async function onPointerMove(event) {
		const hold = held.current
		if (hold && (hold.isMoved || Math.hypot(event.screenX - hold.x, event.screenY - hold.y) > MOVED)) {
			hold.isMoved = true
			await native.followPointer()
		} else {
			// not held, or not yet away
		}
	}
	async function onPointerUp() {
		const hold = held.current
		held.current = undefined
		if (hold?.isMoved) {
			const [x, y] = await native.followPointer()
			await changeSetting("widget", { x, y })
		} else if (hold) {
			onClick()
		} else {
			// another button
		}
	}
	return { onPointerDown, onPointerMove, onPointerUp }
}

// until the file is read
const NO_PHOTO = { picture: "none", place: "top", area: 0, transparency: 0 }

function OpenWidget({ path, size, region, onSize }) {
	const { calendar } = useCalendar(path)
	const today = useToday()
	const [isChoosing, setIsChoosing] = useState(false)
	const hold = useHold(() => (isChoosing ? setIsChoosing(false) : native.showWindow()))
	function onContextMenu(event) {
		event.preventDefault()
		setIsChoosing(true)
	}
	const photo = calendar ? photoFor(calendar, today) : NO_PHOTO
	const words = useWordsOn(photo)
	const ink = isClear(photo.transparency) ? words : ""
	let shown = null
	if (calendar) {
		const coming = comingUp(calendar, today)
		const isRed = numberColour(calendar, today)
		shown = (
			<main
				className={`widget ${size} ${photo.isOwn ? "" : "of_month"}`}
				style={photoStyle(photo)}
				onContextMenu={onContextMenu}
				{...hold}
			>
				<div className="shade">
					<strong style={{ "--holiday": isRed || undefined }}>{Number(today.slice(8))}</strong>
					<span>
						{WEEKDAYS[weekdayOf(today)]}, {monthName(today)}
					</span>
					{size === "small" && coming[0] ? (
						<small>
							{awayWords(today, coming[0].day)}: {coming[0].title}
						</small>
					) : null}
				</div>
				{size !== "small" ? (
					<div className={`beside ${ink}`}>
						<b>{monthName(today)}</b>
						<SmallMonth
							calendar={calendar}
							month={today}
							today={today}
							weekStart={firstWeekday(region)}
							onDay={() => undefined}
						/>
					</div>
				) : null}
				{size === "large" ? (
					<div className={`below ${ink}`}>
						{coming.slice(0, SHOWN.large).map((each, index) => (
							<Coming key={index} calendar={calendar} today={today} coming={each} />
						))}
					</div>
				) : null}
				{size === "medium" && coming[0] ? (
					<small className="next">
						{awayWords(today, coming[0].day)}: {coming[0].title}
					</small>
				) : null}
				{isChoosing ? (
					<Sizes
						size={size}
						onClose={() => changeSetting("widget", { isShown: false })}
						onSize={(name) => {
							setIsChoosing(false)
							onSize(name)
						}}
					/>
				) : null}
			</main>
		)
	} else {
		// not read yet
	}
	return shown
}

// the calendar of this year in the folder, else the one open last
async function widgetPath(day) {
	const { path } = await readSetting("window")
	const paths = await native.listCalendars()
	const year = day.slice(0, 4)
	return path?.includes(year) ? path : (paths.find((each) => each.includes(year)) ?? path ?? paths[0] ?? "")
}

export function WidgetView() {
	const today = useToday()
	const [state, setState] = useState({ path: "", size: FIRST_SIZE, region: "" })
	const isInFront = useRef(false)

	async function showInFront(shownAt) {
		const wanted = Date.now() - shownAt < IN_FRONT
		if (wanted !== isInFront.current) {
			isInFront.current = wanted
			await native.widgetInFront(String(wanted))
		} else {
			// where it lies already
		}
	}

	async function look() {
		const setting = await readSetting("widget")
		const path = await widgetPath(today)
		if (setting.isShown === false) {
			await native.closeWindow()
		} else {
			await showInFront(setting.shownAt ?? 0)
			setState((before) => {
				const next = { ...before, path, size: setting.size ?? FIRST_SIZE }
				return next.path === before.path && next.size === before.size ? before : next
			})
		}
	}

	useEffect(() => {
		async function start() {
			const { x, y, size } = await readSetting("widget")
			const { width, height } = SIZES[size ?? FIRST_SIZE]
			const { region } = await native.systemFacts()
			setState((before) => ({ ...before, region }))
			await changeSetting("widget", { isShown: true })
			await native.widgetSize(width, height)
			await (x === undefined ? native.widgetPlace() : native.widgetPlace(x, y))
		}
		start()
	}, [])

	useEffect(() => {
		look()
		const timer = setInterval(look, LOOK_EVERY)
		return () => clearInterval(timer)
	}, [today])

	useEffect(() => {
		native.widgetSize(SIZES[state.size].width, SIZES[state.size].height)
	}, [state.size])

	return state.path !== "" ? (
		<OpenWidget
			key={state.path}
			path={state.path}
			size={state.size}
			region={state.region}
			onSize={(size) => changeSetting("widget", { size }).then(look)}
		/>
	) : (
		<main
			className="widget small of_month"
			style={{ "--picture": `url("${monthPictureOf(today)}")` }}
			onClick={() => native.showWindow()}
		>
			<div className="shade">
				<span>Create a Calendar…</span>
			</div>
		</main>
	)
}
