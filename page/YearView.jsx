// page/YearView.jsx: the whole year at a glance, and what is counted from it (format/countYear.js).
import { useState } from "react"
import { breaksOf, countYear } from "../format/countYear.js"
import { dayWords, monthName, monthsAfter } from "../format/days.js"
import { paperOf } from "../format/colours.js"
import { Icon, StickerIcon } from "./Icon.jsx"
import { SmallMonth } from "./SmallMonth.jsx"
import { useToday } from "./useToday.js"
import "./YearView.css"

// "20–29 March", "30 April – 2 May"
function spanWords(first, last) {
	const isOneMonth = first.slice(0, 7) === last.slice(0, 7)
	const start = isOneMonth ? Number(first.slice(8)) : `${Number(first.slice(8))} ${monthName(first)}`
	return `${start} – ${Number(last.slice(8))} ${monthName(last)}`
}

// a country and its working days; any number of them pressed, at least one, whose best days for leave are listed
function Countries({ countries, colours, chosen, onChosen }) {
	function toggle(name) {
		const next = chosen.includes(name) ? chosen.filter((each) => each !== name) : [...chosen, name]
		onChosen(next.length > 0 ? next : chosen)
	}
	return (
		<section>
			<h2>Working Days</h2>
			{countries.map((each) => (
				<button
					key={each.name}
					className="country_count"
					role="checkbox"
					aria-checked={chosen.includes(each.name)}
					title={`${each.workingDays} working days, ${each.holidaysOnWeekday} holidays on a weekday`}
					onClick={() => toggle(each.name)}
				>
					<Icon name={chosen.includes(each.name) ? "circle-check" : "circle"} />
					<span style={{ "--holiday": colours[each.name] }}>{each.name || "This Year"}</span>
					<b>{each.workingDays}</b>
				</button>
			))}
		</section>
	)
}

function Breaks({ calendar, colours, chosen, onDay }) {
	const breaks = breaksOf(calendar, chosen)
	return (
		<section>
			<h2>Best Days for Leave</h2>
			{breaks.map((each) => (
				<button
					key={`${each.country} ${each.first}`}
					className="break"
					style={{ "--holiday": colours[each.country] }}
					onClick={() => onDay(each.first)}
					title={`${each.country}: leave on ${each.leave.map(dayWords).join(", ")}`}
				>
					<b>{spanWords(each.first, each.last)}</b>
					<span>
						{each.leave.length} {each.leave.length === 1 ? "day" : "days"} of leave, {each.length} off
					</span>
				</button>
			))}
			{breaks.length === 0 ? <p className="quiet">No suitable holidays this year.</p> : null}
		</section>
	)
}

function Kinds({ calendar, count }) {
	const most = Math.max(...count.stickers.map((sticker) => sticker.count))
	return (
		<section>
			<h2>Stickers</h2>
			{count.stickers.map((sticker) => {
				const kind = calendar.stickers.find((each) => each.name === sticker.name) ?? { icon: "", colour: "" }
				return (
					<div className="kind" key={sticker.name}>
						<span>
							<StickerIcon icon={kind.icon} pictures={calendar.pictures} /> {sticker.name}
						</span>
						<div className="kind_bar">
							<i style={{ backgroundColor: paperOf(kind.colour), width: `${(sticker.count / most) * 100}%` }} />
						</div>
						<b>{sticker.count}</b>
					</div>
				)
			})}
		</section>
	)
}

export function YearView({ calendar, day, onDay, onMonth, weekStart }) {
	const today = useToday()
	const year = day.slice(0, 4)
	const months = Array.from({ length: 12 }, (none, index) => monthsAfter(`${year}-01-01`, index))
	const count = countYear({ ...calendar, year })
	const colours = Object.fromEntries(calendar.countries.map((country) => [country.name, country.colour]))
	const names = count.countries.map((country) => country.name)
	const [chosen, setChosen] = useState([names[0]])
	// a country taken out of the calendar meanwhile goes no more
	const still = chosen.filter((name) => names.includes(name))
	const going = still.length > 0 ? still : [names[0]]
	function openDay(next) {
		onMonth(next)
		onDay(next, true)
	}
	return (
		<div className="year">
			<div className="year_parts">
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
				<aside className="counts">
					<Countries countries={count.countries} colours={colours} chosen={going} onChosen={setChosen} />
					<Breaks calendar={{ ...calendar, year }} colours={colours} chosen={going} onDay={onMonth} />
					{count.stickers.length > 0 ? <Kinds calendar={calendar} count={count} /> : null}
				</aside>
			</div>
		</div>
	)
}
