// page/WeekView.jsx: a week: a row a day, each sticker whole, with its words.
import { weekOf } from "../format/days.js"
import { DayCell } from "./DayCell.jsx"
import { WeekdayNames } from "./MonthView.jsx"
import { useToday } from "./useToday.js"
import "./WeekView.css"

export function WeekView({ file, calendar, day, openDay, onDay, onSticker, weekStart }) {
	const today = useToday()
	const week = weekOf(day, weekStart)
	return (
		<div className="whole_week">
			{week.map((each) => (
				<div className="week_row" key={each}>
					<WeekdayNames calendar={calendar} days={[each]} />
					<DayCell
						calendar={calendar}
						change={file.change}
						day={each}
						today={today}
						isFocus={each === day}
						isOpen={each === openDay}
						isWhole
						most={Infinity}
						onDay={onDay}
						onSticker={onSticker}
					/>
				</div>
			))}
		</div>
	)
}
