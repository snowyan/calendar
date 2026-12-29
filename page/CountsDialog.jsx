// page/CountsDialog.jsx: the activities of the year, of a month or of a week, each kind over its time (format/activity.js); under the year
// also each country's working days and the best days for leave (format/countYear.js).
import { useState } from "react"
import { activityOf, kindsOfYear } from "../format/activity.js"
import { breaksOf, countYear } from "../format/countYear.js"
import { dayWords, monthName } from "../format/days.js"
import { inkOn, paperOf } from "../format/colours.js"
import { pageAfter } from "../format/pages.js"
import { Dialog } from "./Dialog.jsx"
import { Icon, StickerIcon } from "./Icon.jsx"
import { titleOf } from "./look.js"
import "./CountsDialog.css"

const VIEWS = [
	["year", "Yearly"],
	["month", "Monthly"],
	["week", "Weekly"],
]

// "4 – 10 Jan", "28 Dec – 3 Jan"
function weekWords(first, last) {
	const short = (day) => `${Number(day.slice(8))} ${monthName(day).slice(0, 3)}`
	const isOneMonth = first.slice(0, 7) === last.slice(0, 7)
	return `${isOneMonth ? Number(first.slice(8)) : short(first)} – ${short(last)}`
}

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
			<h3>Working Days</h3>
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
			<h3>Best Days for Leave</h3>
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

// one plot: a row for each kind, the time along it, a rectangle where there are some, their number in it when there are more than one.
// The rows are the whole year's, so they stay as they are from tab to tab.
function Activity({ calendar, activity, kinds }) {
	const columns = { gridTemplateColumns: `7em repeat(${activity.bars.length}, minmax(0, 1fr)) 2em` }
	return (
		<section>
			<h3>Activities</h3>
			<div className="activity">
				{kinds.map((name) => {
					const paper = paperOf(calendar.stickers.find((each) => each.name === name)?.colour ?? "")
					const isKind = (card) => card.sticker === name
					return (
						<div className="activity_row" key={name} style={columns}>
							<span className="activity_name">
								<StickerIcon icon={calendar.stickers.find((each) => each.name === name)?.icon ?? ""} pictures={calendar.pictures} /> {name}
							</span>
							{activity.bars.map((bar) => (
								<ActivityCell key={bar.first} cards={bar.cards.filter(isKind)} paper={paper} />
							))}
							<b>{activity.cards.filter(isKind).length || ""}</b>
						</div>
					)
				})}
				<div className="activity_row activity_times" style={columns}>
					<span />
					{activity.bars.map((bar) => (
						<small key={bar.first}>{bar.label}</small>
					))}
				</div>
			</div>
			{kinds.length === 0 ? <p className="quiet">No activities this year.</p> : null}
		</section>
	)
}

function ActivityCell({ cards, paper }) {
	return cards.length > 0 ? (
		<i
			style={{ backgroundColor: paper, color: inkOn(paper) }}
			title={cards.map((card) => `${dayWords(card.day)}: ${titleOf(card)}`).join("\n")}
		>
			{cards.length > 1 ? cards.length : ""}
		</i>
	) : (
		<span />
	)
}

// day: the one the calendar shows, whose month and week it begins with; onDay(day): that day's month is shown
export function CountsDialog({ calendar, day, weekStart, onDay, onClose }) {
	const [view, setView] = useState("year")
	const [shown, setShown] = useState(day)
	const activity = activityOf(calendar, { day: shown, view, weekStart })
	const { countries } = countYear(calendar)
	const colours = Object.fromEntries(calendar.countries.map((country) => [country.name, country.colour]))
	const [chosen, setChosen] = useState([countries[0].name])
	const pageAt = (count) => pageAfter({ year: calendar.year, day: shown, view, count, weekStart })

	return (
		<Dialog title="Analysis" className="counts" onClose={onClose}>
			<div className="counts_time">
				<div className="group" role="tablist">
					{VIEWS.map(([name, label]) => (
						<button key={name} className="button" role="tab" aria-selected={name === view} onClick={() => setView(name)}>
							{label}
						</button>
					))}
				</div>
				{view === "year" ? null : (
					<div className="group">
						<button className="plain" aria-label="Earlier" title="Earlier" disabled={pageAt(-1) === ""} onClick={() => setShown(pageAt(-1))}>
							<Icon name="chevron-left" />
						</button>
						<b>{view === "month" ? monthName(shown) : weekWords(activity.first, activity.last)}</b>
						<button className="plain" aria-label="Later" title="Later" disabled={pageAt(1) === ""} onClick={() => setShown(pageAt(1))}>
							<Icon name="chevron-right" />
						</button>
					</div>
				)}
			</div>
			<Activity calendar={calendar} activity={activity} kinds={kindsOfYear(calendar)} />
			{view === "year" ? (
				<>
					<Countries countries={countries} colours={colours} chosen={chosen} onChosen={setChosen} />
					<Breaks calendar={calendar} colours={colours} chosen={chosen} onDay={onDay} />
				</>
			) : null}
		</Dialog>
	)
}
