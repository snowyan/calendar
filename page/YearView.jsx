// page/YearView.jsx: the whole year at a glance.
import { monthName, monthsAfter } from "../format/days.js"
import { SmallMonth } from "./SmallMonth.jsx"
import { useToday } from "./useToday.js"
import "./YearView.css"

export function YearView({ calendar, day, onDay, onMonth, weekStart }) {
	const today = useToday()
	const year = day.slice(0, 4)
	const months = Array.from({ length: 12 }, (none, index) => monthsAfter(`${year}-01-01`, index))
	function openDay(next) {
		onMonth(next)
		onDay(next, true)
	}
	return (
		<div className="year">
			<div className="months">
				{months.map((month) => (
					<div className="year_month" key={month}>
						<button className="month_name" onClick={() => onMonth(month)}>
							{monthName(month)}
						</button>
						<SmallMonth calendar={calendar} month={month} today={today} weekStart={weekStart} onDay={openDay} />
					</div>
				))}
			</div>
		</div>
	)
}
