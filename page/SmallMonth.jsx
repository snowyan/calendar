// page/SmallMonth.jsx: a month as small numbers, for the year and the widget: holidays in their colour, a day with a
// sticker on it.
import { dayWords, WEEKDAYS, weekdayOf, weeksOf } from "../format/days.js"
import { inkOn } from "../format/colours.js"
import { cardsOn, dayInk, holidaysOn, numberColour, stickerOf, titleOf, todayStyle } from "./look.js"
import "./SmallMonth.css"

function wordsOf(calendar, day, cards) {
	return [
		dayWords(day),
		...holidaysOn(calendar, day).map((holiday) => `${holiday.title}, ${holiday.country}`),
		...cards.map(titleOf),
	].join("\n")
}

function SmallDay({ calendar, day, isToday, onDay }) {
	const cards = cardsOn(calendar, day)
	const red = numberColour(calendar, day)
	let look
	if (isToday) {
		look = todayStyle(calendar)
	} else if (cards.length > 0) {
		const { paper } = stickerOf(calendar, cards[0])
		look = { backgroundColor: paper, color: inkOn(paper) }
	} else {
		look = dayInk(calendar, red)
	}
	const style = { "--holiday": red || undefined, ...look }
	return (
		<button
			className={`small_day${isToday ? " today" : ""}${cards.length > 0 ? " has_note" : ""}`}
			style={style}
			tabIndex={-1}
			title={wordsOf(calendar, day, cards)}
			onClick={() => onDay(day)}
		>
			{Number(day.slice(8))}
		</button>
	)
}

export function SmallMonth({ calendar, month, today, weekStart, onDay }) {
	const weeks = weeksOf(month, weekStart)
	return (
		<div className="small_month">
			{weeks[0].map((day) => (
				<span
					key={day}
					className="small_weekday"
					style={dayInk(calendar, calendar.holidays.weekdays[weekdayOf(day)] ?? "")}
				>
					{WEEKDAYS[weekdayOf(day)].slice(0, 1)}
				</span>
			))}
			{weeks
				.flat()
				.map((day) =>
					day.startsWith(month.slice(0, 7)) ? (
						<SmallDay key={day} calendar={calendar} day={day} isToday={day === today} onDay={onDay} />
					) : (
						<span key={day} />
					),
				)}
		</div>
	)
}
