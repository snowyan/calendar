// page/DayCell.jsx: a day of the month or of the week: its number, its holidays, its stickers; the arrows walk from
// day to day.
import { withCardChanged } from "../format/cards.js"
import { daysAfter, dayWords } from "../format/days.js"
import { cardsOn, dayStyle, holidaysOn, numberColour } from "./look.js"
import { DRAGGED, Note } from "./Note.jsx"

const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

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
				style={{ "--holiday": holiday.colour }}
				title={`${holiday.title}, ${holiday.country}`}
			>
				{holiday.title}
			</span>
		))
}

// most: how many stickers there is room for; the rest are counted
export function DayCell({ calendar, change, day, today, isFocus, isOpen, isOutside, isWhole, most, onDay }) {
	const cards = cardsOn(calendar, day)
	const shown = cards.length > most ? cards.slice(0, Math.max(0, most - 1)) : cards
	const isToday = day === today
	const options = { day, isToday }

	function onKeyDown(event) {
		const step = STEPS[event.key]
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

	function onDragOver(event) {
		if (event.dataTransfer.types.includes(DRAGGED)) {
			event.preventDefault()
			event.currentTarget.classList.add("under")
		} else {
			// not a sticker
		}
	}

	function onDrop(event) {
		event.preventDefault()
		event.currentTarget.classList.remove("under")
		const card = calendar.cards[Number(event.dataTransfer.getData(DRAGGED))]
		change((text) => withCardChanged(text, card, { day }))
	}

	return (
		<div
			className={`day${isToday ? " today" : ""}${isOutside ? " outside" : ""}${isOpen ? " open" : ""}`}
			data-day={day}
			role="button"
			tabIndex={isFocus ? 0 : -1}
			aria-label={dayWords(day)}
			style={dayStyle(calendar, "day", options)}
			onClick={() => onDay(day, true)}
			onKeyDown={onKeyDown}
			onDragOver={onDragOver}
			onDragLeave={(event) => event.currentTarget.classList.remove("under")}
			onDrop={onDrop}
		>
			<div className="day_head">
				<b
					className="number"
					style={{ "--holiday": numberColour(calendar, day) || undefined, ...dayStyle(calendar, "number", options) }}
				>
					{Number(day.slice(8))}
				</b>
				<HolidayNames calendar={calendar} day={day} />
			</div>
			{shown.map((card, index) => (
				<Note key={index} calendar={calendar} card={card} isWhole={isWhole} onOpen={() => onDay(day, true)} />
			))}
			{shown.length < cards.length ? <span className="more">+{cards.length - shown.length}</span> : null}
		</div>
	)
}
