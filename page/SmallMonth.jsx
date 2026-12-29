// page/SmallMonth.jsx: a month as small numbers, for the year and the widget: holidays in their colour, a day with a
// sticker on it.
import { dayWords, WEEKDAYS, weekdayOf, weeksOf } from "../format/days.js"
import { cardsOn, holidaysOn, numberColour, stickerOf, titleOf } from "./look.js"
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
	const style = {
		"--holiday": numberColour(calendar, day) || undefined,
		backgroundColor: cards.length > 0 && !isToday ? stickerOf(calendar, cards[0]).paper : undefined,
	}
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
				<span key={day} className="small_weekday" style={{ "--holiday": calendar.holidays.weekdays[weekdayOf(day)] }}>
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
