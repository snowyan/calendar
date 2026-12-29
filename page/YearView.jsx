// page/YearView.jsx: the whole year at a glance, and what is counted from it (format/countYear.js).
import { useState } from "react"
import { countYear } from "../format/countYear.js"
import { dayWords, monthName, monthsAfter } from "../format/days.js"
import { paperOf } from "../format/colours.js"
import { StickerIcon } from "./Icon.jsx"
import { SmallMonth } from "./SmallMonth.jsx"
import { useToday } from "./useToday.js"
import "./YearView.css"

// "20–29 March", "30 April – 2 May"
function spanWords(first, last) {
	const isOneMonth = first.slice(0, 7) === last.slice(0, 7)
	const start = isOneMonth ? Number(first.slice(8)) : `${Number(first.slice(8))} ${monthName(first)}`
	return `${start} – ${Number(last.slice(8))} ${monthName(last)}`
}

function CountryCount({ count, colour }) {
	return (
		<div className="country_count">
			{count.name !== "" ? <h3 style={{ "--holiday": colour }}>{count.name}</h3> : null}
			<div>
				<b>{count.workingDays}</b> working days
			</div>
			<div>
				<b>{count.holidaysOnWeekday}</b> holidays on a weekday
			</div>
		</div>
	)
}

function Breaks({ countries, onDay }) {
	const [chosen, setChosen] = useState(0)
	const count = countries[Math.min(chosen, countries.length - 1)]
	return (
		<>
			<h2>Best Days for Leave</h2>
			{countries.length > 1 ? (
				<div className="group">
					{countries.map((each, index) => (
						<button key={each.name} className="button" aria-pressed={each === count} onClick={() => setChosen(index)}>
							{each.name}
						</button>
					))}
				</div>
			) : null}
			{count.breaks.map((each) => (
				<button
					key={each.first}
					className="break"
					onClick={() => onDay(each.first)}
					title={`Leave on ${each.leave.map(dayWords).join(", ")}`}
				>
					<b>{spanWords(each.first, each.last)}</b>
					<span>
						{each.leave.length} {each.leave.length === 1 ? "day" : "days"} of leave, {each.length} days off
					</span>
				</button>
			))}
			{count.breaks.length === 0 ? <p className="quiet">No suitable holidays this year.</p> : null}
		</>
	)
}

function Kinds({ calendar, count }) {
	const most = Math.max(...count.stickers.map((sticker) => sticker.count))
	return (
		<>
			<h2>Stickers</h2>
			{count.stickers.map((sticker) => {
				const kind = calendar.stickers.find((each) => each.name === sticker.name) ?? { icon: "", colour: "" }
				return (
					<div className="kind" key={sticker.name}>
						<span>
							<StickerIcon icon={kind.icon} pictures={calendar.pictures} /> {sticker.name}
						</span>
						<i style={{ backgroundColor: paperOf(kind.colour), width: `${(sticker.count / most) * 100}%` }} />
						<b>{sticker.count}</b>
					</div>
				)
			})}
		</>
	)
}

export function YearView({ calendar, day, onDay, onMonth, weekStart }) {
	const today = useToday()
	const year = day.slice(0, 4)
	const months = Array.from({ length: 12 }, (none, index) => monthsAfter(`${year}-01-01`, index))
	const count = countYear({ ...calendar, year })
	const colours = Object.fromEntries(calendar.countries.map((country) => [country.name, country.colour]))
	function openDay(next) {
		onMonth(next)
		onDay(next, true)
	}
	return (
		<div className="year">
			<div className="months">
				{months.map((month) => (
					<div key={month}>
						<button className="month_name" onClick={() => onMonth(month)}>
							{monthName(month)}
						</button>
						<SmallMonth calendar={calendar} month={month} today={today} weekStart={weekStart} onDay={openDay} />
					</div>
				))}
			</div>
			<aside className="counts">
				<div className="country_counts">
					{count.countries.map((each) => (
						<CountryCount key={each.name} count={each} colour={colours[each.name]} />
					))}
				</div>
				<Breaks countries={count.countries} onDay={onMonth} />
				{count.stickers.length > 0 ? <Kinds calendar={calendar} count={count} /> : null}
			</aside>
		</div>
	)
}
