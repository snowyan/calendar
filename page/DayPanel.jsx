// page/DayPanel.jsx: an open day at the right: its holidays, its stickers to write on, and the kinds to add.
import { useEffect, useRef, useState } from "react"
import { withCardAdded, withCardChanged, withoutCard } from "../format/cards.js"
import { dayWords, isDay } from "../format/days.js"
import { paperOf } from "../format/colours.js"
import { EditedText } from "./EditedText.jsx"
import { Icon, StickerIcon } from "./Icon.jsx"
import { cardsOn, holidaysOn, stickerOf } from "./look.js"
import "./DayPanel.css"

// asked where it was pressed; Enter deletes it, Escape cancels
function DeleteQuestion({ onYes, onNo }) {
	const $yes = useRef(null)
	useEffect(() => $yes.current.focus(), [])
	function onKeyDown(event) {
		if (event.key === "Escape") {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			onNo()
		} else {
			// Enter presses the button that has the focus
		}
	}
	return (
		<div className="question" onKeyDown={onKeyDown}>
			<span>This cannot be undone.</span>
			<button className="button" onClick={onNo}>
				Cancel
			</button>
			<button className="button" ref={$yes} onClick={onYes}>
				Delete
			</button>
		</div>
	)
}

function CardEditor({ calendar, card, change, isFresh, onDay }) {
	const [isAsking, setIsAsking] = useState(false)
	const sticker = stickerOf(calendar, card)
	const write = (changes) => change((text) => withCardChanged(text, card, changes))
	function onMoved(event) {
		if (isDay(event.target.value)) {
			write({ day: event.target.value })
			onDay(event.target.value, true)
		} else {
			// a date half typed
		}
	}
	return (
		<article className={`card${card.isDone ? " done" : ""}`} style={{ backgroundColor: sticker.paper }}>
			<div className="card_line">
				<button
					className="plain"
					role="checkbox"
					aria-checked={card.isDone}
					title={card.isDone ? "Mark as Not Done" : "Mark as Done"}
					onClick={() => write({ done: card.isDone ? "" : "yes" })}
				>
					<Icon name={card.isDone ? "circle-check" : "circle"} />
				</button>
				<EditedText value={card.title} label={card.sticker} isFresh={isFresh} onText={(title) => write({ title })} />
				<span className="card_icon" title={card.sticker}>
					<StickerIcon icon={sticker.icon} pictures={calendar.pictures} />
				</span>
			</div>
			<EditedText isLong value={card.description} label="Note" onText={(description) => write({ description })} />
			<div className="card_line">
				<input type="date" aria-label="Day" value={card.day} onChange={onMoved} />
				<button className="plain" title="Delete" aria-label="Delete" onClick={() => setIsAsking(true)}>
					<Icon name="trash-2" />
				</button>
			</div>
			{isAsking ? (
				<DeleteQuestion
					onNo={() => setIsAsking(false)}
					onYes={() => {
						setIsAsking(false)
						change((text) => withoutCard(text, card))
					}}
				/>
			) : null}
		</article>
	)
}

export function DayPanel({ calendar, change, day, onDay }) {
	const [fresh, setFresh] = useState(-1)
	const cards = cardsOn(calendar, day)
	function add(sticker) {
		setFresh(cards.length)
		change((text) => withCardAdded(text, { day, sticker: sticker.name, title: "" }))
	}
	return (
		<aside className="day_panel" aria-label={dayWords(day)}>
			<header>
				<h2>{dayWords(day)}</h2>
				<button className="plain" title="Close (Escape)" aria-label="Close" onClick={() => onDay(day, false)}>
					<Icon name="x" />
				</button>
			</header>
			{holidaysOn(calendar, day).map((holiday, index) => (
				<p key={index} className="day_holiday" style={{ "--holiday": holiday.colour }}>
					<b>{holiday.title}</b> {holiday.country}
				</p>
			))}
			{cards.map((card, index) => (
				<CardEditor
					key={index}
					calendar={calendar}
					card={card}
					change={change}
					isFresh={index === fresh}
					onDay={onDay}
				/>
			))}
			<div className="kinds_to_add">
				{calendar.stickers.map((sticker) => (
					<button
						key={sticker.name}
						className="note"
						style={{ backgroundColor: paperOf(sticker.colour) }}
						onClick={() => add(sticker)}
						title={`Add ${sticker.name}`}
					>
						<StickerIcon icon={sticker.icon} pictures={calendar.pictures} /> {sticker.name}
					</button>
				))}
			</div>
		</aside>
	)
}
