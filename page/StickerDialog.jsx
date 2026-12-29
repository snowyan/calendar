// page/StickerDialog.jsx: one sticker in a box of its own: the sticker itself to write on, under it its
// kind and its day.
import { useEffect, useRef, useState } from "react"
import { withCardChanged, withoutCard } from "../format/cards.js"
import { inkOn } from "../format/colours.js"
import { isDay } from "../format/days.js"
import { Dialog } from "./Dialog.jsx"
import { EditedText } from "./EditedText.jsx"
import { Icon } from "./Icon.jsx"
import { stickerOf } from "./look.js"
import "./StickerDialog.css"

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

// isFresh: just made, its title is written first; onMoved(day): it goes to another day
export function StickerDialog({ calendar, card, change, isFresh, onMoved, onClose }) {
	const [isAsking, setIsAsking] = useState(false)
	const kinds = calendar.stickers.map((sticker) => sticker.name)
	const { paper } = stickerOf(calendar, card)
	const write = (changes) => change((text) => withCardChanged(text, card, changes))

	function onDay(event) {
		if (isDay(event.target.value)) {
			onMoved(event.target.value)
			write({ day: event.target.value })
		} else {
			// a date half typed
		}
	}

	const head = (
		<div className={`written${card.isDone ? " done" : ""}`}>
			<button
				className="plain"
				role="checkbox"
				aria-checked={card.isDone}
				title={card.isDone ? "Mark as Not Done" : "Mark as Done"}
				onClick={() => write({ done: card.isDone ? "" : "yes" })}
			>
				<Icon name={card.isDone ? "square-check" : "square"} />
			</button>
			<EditedText value={card.title} label={card.sticker} isFresh={isFresh} onText={(title) => write({ title })} />
			<button className="plain" title="Delete" aria-label="Delete" onClick={() => setIsAsking(true)}>
				<Icon name="trash-2" />
			</button>
			<EditedText isLong value={card.description} label="Note" onText={(description) => write({ description })} />
			{isAsking ? (
				<DeleteQuestion
					onNo={() => setIsAsking(false)}
					onYes={() => {
						onClose()
						change((text) => withoutCard(text, card))
					}}
				/>
			) : null}
		</div>
	)

	return (
		<Dialog
			title="Sticker"
			className="sticker_dialog"
			paper={paper}
			ink={inkOn(paper)}
			head={head}
			onClose={onClose}
		>
			<select aria-label="Kind" value={card.sticker} onChange={(event) => write({ sticker: event.target.value })}>
				{(kinds.includes(card.sticker) ? kinds : [card.sticker, ...kinds]).map((name) => (
					<option key={name}>{name}</option>
				))}
			</select>
			<input type="date" aria-label="Day" value={card.day} onChange={onDay} />
		</Dialog>
	)
}
