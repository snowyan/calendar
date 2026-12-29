// page/MonthView.jsx: a month: its weeks on the paper, the days of the months beside it pale.
import { useEffect, useRef, useState } from "react"
import { WEEKDAYS, weekdayOf, weekNumber, weeksOf } from "../format/days.js"
import { DayCell } from "./DayCell.jsx"
import { chosenColour, chosenStyle, dayInk, partStyle } from "./look.js"
import { useToday } from "./useToday.js"
import "./MonthView.css"

const HEAD_HEIGHT = 30
const NOTE_HEIGHT = 25

// how many stickers a day has room for, as high as the window makes it
function useRoom(weekCount) {
	const $weeks = useRef(null)
	const [room, setRoom] = useState(3)
	useEffect(() => {
		const observer = new ResizeObserver((entries) => {
			const height = entries[0].contentRect.height / weekCount
			setRoom(Math.max(1, Math.floor((height - HEAD_HEIGHT) / NOTE_HEIGHT)))
		})
		observer.observe($weeks.current)
		return () => observer.disconnect()
	}, [weekCount])
	return [$weeks, room]
}

export function WeekdayNames({ calendar, days }) {
	const { weekdays } = calendar.holidays
	return days.map((day) => (
		<span
			key={weekdayOf(day)}
			className="weekday"
			style={{ ...dayInk(calendar, weekdays[weekdayOf(day)] ?? ""), ...partStyle(calendar, "weekday") }}
		>
			{WEEKDAYS[weekdayOf(day)].slice(0, 3)}
		</span>
	))
}

export function MonthView({ file, calendar, day, openDay, onDay, onSticker, weekStart }) {
	const today = useToday()
	const weeks = weeksOf(day, weekStart)
	const [$weeks, room] = useRoom(weeks.length)
	return (
		<div className="month">
			<div className="weekdays">
				<span />
				{<WeekdayNames calendar={calendar} days={weeks[0]} />}
			</div>
			<div className="weeks" ref={$weeks} style={{ gridTemplateRows: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
				{weeks.map((week) => (
					<div className="week" key={week[0]}>
						<span
							className="week_number"
							title="Week"
							style={{ ...partStyle(calendar, "week"), ...chosenStyle(chosenColour(calendar, "week")) }}
						>
							W{weekNumber(week.find((each) => weekdayOf(each) === 4))}
						</span>
						{week.map((each) => (
							<DayCell
								key={each}
								calendar={calendar}
								change={file.change}
								day={each}
								today={today}
								isFocus={each === day}
								isOpen={each === openDay}
								isOutside={!each.startsWith(day.slice(0, 7))}
								most={room}
								onDay={onDay}
								onSticker={onSticker}
							/>
						))}
					</div>
				))}
			</div>
		</div>
	)
}
