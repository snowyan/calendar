// page/Note.jsx: a sticker on its day: it opens its day, and is dragged onto another.
import { StickerIcon } from "./Icon.jsx"
import { partStyle, stickerOf, titleOf } from "./look.js"
import "./Note.css"

export const DRAGGED = "application/x-calendar-card"

export function Note({ calendar, card, isWhole, onOpen }) {
	const sticker = stickerOf(calendar, card)
	function onDragStart(event) {
		event.dataTransfer.setData(DRAGGED, String(calendar.cards.indexOf(card)))
		event.dataTransfer.setData("text/plain", titleOf(card))
		event.dataTransfer.effectAllowed = "move"
	}
	function onClick(event) {
		event.stopPropagation()
		onOpen()
	}
	return (
		<button
			className={`note${card.isDone ? " done" : ""}`}
			tabIndex={-1}
			draggable
			title={titleOf(card)}
			onDragStart={onDragStart}
			onClick={onClick}
			style={{ backgroundColor: sticker.paper, ...partStyle(calendar, "sticker") }}
		>
			<span className="note_title">
				<StickerIcon icon={sticker.icon} pictures={calendar.pictures} /> {titleOf(card)}
			</span>
			{isWhole && card.description !== "" ? <span className="note_words">{card.description}</span> : null}
		</button>
	)
}
