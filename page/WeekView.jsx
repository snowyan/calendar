// page/WeekView.jsx: a week: seven high days, each sticker whole, with its words.
import { weekOf } from "../format/days.js"
import { DayCell } from "./DayCell.jsx"
import { WeekdayNames } from "./MonthView.jsx"
import { useToday } from "./useToday.js"
import "./WeekView.css"

export function WeekView({ file, calendar, day, openDay, onDay, weekStart }) {
	const today = useToday()
	const week = weekOf(day, weekStart)
	return (
		<div className="whole_week">
			<WeekdayNames calendar={calendar} days={week} />
			{week.map((each) => (
				<DayCell
					key={each}
					calendar={calendar}
					change={file.change}
					day={each}
					today={today}
					isFocus={each === day}
					isOpen={each === openDay}
					isWhole
					most={Infinity}
					onDay={onDay}
				/>
			))}
		</div>
	)
}
