// page/DayCell.jsx: a day of the month or of the week: its number, its holidays, its stickers; the arrows walk from
// day to day.
import { daysAfter, dayWords } from "../format/days.js"
import { cardsOn, chosenColour, chosenStyle, dayStyle, holidayInk, holidaysOn, numberColour, todayStyle } from "./look.js"
import { Note } from "./Note.jsx"

const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
// in the week a day stands under the other
const WEEK_STEPS = { ...STEPS, ArrowUp: -1, ArrowDown: 1 }

function focusOn(day) {
	requestAnimationFrame(() => document.querySelector(`[data-day="${day}"]`)?.focus())
}

export function HolidayNames({ calendar, day }) {
	return holidaysOn(calendar, day)
		.filter((holiday) => holiday.title !== "")
		.map((holiday, index) => (
			<span
				key={index}
				className="holiday"
				style={holidayInk(calendar, holiday)}
				title={`${holiday.title}, ${holiday.country}`}
			>
				{holiday.title}
			</span>
		))
}

// most: how many stickers there is room for; the rest are counted. onSticker(day, place): one opens
export function DayCell({
	calendar,
	change,
	day,
	today,
	isFocus,
	isOpen,
	isOutside,
	isWhole,
	most,
	onDay,
	onSticker,
}) {
	const cards = cardsOn(calendar, day)
	// a holiday's line takes a sticker's place
	const free = Math.max(1, most - holidaysOn(calendar, day).filter((holiday) => holiday.title !== "").length)
	const shown = cards.length > free ? cards.slice(0, free - 1) : cards
	const isToday = day === today
	// each sticker may take two lines
	const isRoomy = shown.length * 2 <= free
	const options = { day, isToday }
	// today's number stands on a ground of its own, in the ink of that unless the file gives today one
	const { color, ...numberStyle } = dayStyle(calendar, "number", options)
	const isInked = color !== undefined && (!isToday || chosenColour(calendar, "number today") !== "")

	function onKeyDown(event) {
		const step = (isWhole ? WEEK_STEPS : STEPS)[event.key]
		if (event.target !== event.currentTarget) {
			// a sticker's own key
		} else if (step !== undefined) {
			event.preventDefault()
			onDay(daysAfter(day, step), false)
			focusOn(daysAfter(day, step))
		} else if (event.key === "Enter" || event.key === " ") {
			event.preventDefault()
			onDay(day, true)
		} else {
			// not ours
		}
	}

	return (
		<div
			className={`day${isToday ? " today" : ""}${isOutside ? " outside" : ""}${isOpen ? " open" : ""}${isRoomy ? " roomy" : ""}`}
			data-day={day}
			role="button"
			tabIndex={isFocus ? 0 : -1}
			aria-label={dayWords(day)}
			style={dayStyle(calendar, "day", options)}
			onClick={() => onDay(day, true)}
			onKeyDown={onKeyDown}
		>
			<div className="day_head">
				<b
					className="number"
					style={{
						"--holiday": numberColour(calendar, day) || undefined,
						...numberStyle,
						...(isToday ? todayStyle(calendar) : {}),
						...(isInked ? chosenStyle(color) : {}),
					}}
				>
					{Number(day.slice(8))}
				</b>
				<HolidayNames calendar={calendar} day={day} />
			</div>
			{shown.map((card, index) => (
				<Note
					key={index}
					calendar={calendar}
					card={card}
					change={change}
					isWhole={isWhole}
					onOpen={() => onSticker(day, index)}
				/>
			))}
			{shown.length < cards.length ? <span className="more">+{cards.length - shown.length}</span> : null}
		</div>
	)
}
