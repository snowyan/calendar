// page/Note.jsx: a sticker on its day: dragged onto another day, opened by a click or Enter; its icon ticks it off.
// And the kinds of stickers, dragged onto a day or clicked to make a new one.
import { withCardChanged } from "../format/cards.js"
import { inkOn, paperOf } from "../format/colours.js"
import { isDay } from "../format/days.js"
import { dragSticker } from "./dragSticker.js"
import { Icon, StickerIcon } from "./Icon.jsx"
import { partStyle, stickerOf, titleOf } from "./look.js"
import "./Note.css"

export function Note({ calendar, card, change, isWhole, tabIndex, onOpen }) {
	const sticker = stickerOf(calendar, card)
	const time = isDay(card.day) ? card.time : ""

	function tick() {
		change((text) => withCardChanged(text, card, { done: card.isDone ? "" : "yes" }))
	}

	function onDay(day) {
		change((text) => withCardChanged(text, card, { day }))
	}

	function onKeyDown(event) {
		if (event.target === event.currentTarget && ["Enter", " "].includes(event.key)) {
			event.preventDefault()
			event.stopPropagation()
			if (event.key === "Enter") {
				onOpen()
			} else {
				tick()
			}
		} else {
			// the tick's own key, or not ours
		}
	}

	return (
		<div
			className={`note${card.isDone ? " done" : ""}`}
			role="button"
			tabIndex={tabIndex ?? -1}
			title={`${time} ${titleOf(card)}`.trim() + "\nClick to edit, drag to another day or onto the picture"}
			onPointerDown={(event) => dragSticker(event, onDay)}
			onClick={(event) => {
				event.stopPropagation()
				onOpen()
			}}
			onKeyDown={onKeyDown}
			style={{ backgroundColor: sticker.paper, color: sticker.ink, ...partStyle(calendar, "sticker") }}
		>
			<button
				className="tick"
				role="checkbox"
				tabIndex={tabIndex ?? -1}
				aria-checked={card.isDone}
				title={card.isDone ? "Mark as Not Done" : "Mark as Done"}
				onClick={(event) => {
					event.stopPropagation()
					tick()
				}}
			>
				{card.isDone ? (
					<Icon name="square-check" />
				) : (
					<>
						<span className="kind">
							<StickerIcon icon={sticker.icon} pictures={calendar.pictures} />
						</span>
						<span className="box">
							<Icon name="square" />
						</span>
					</>
				)}
			</button>
			<span className="note_title">
				{time !== "" ? <span className="note_time">{time} </span> : null}
				{titleOf(card)}
			</span>
			{isWhole && card.description !== "" ? <span className="note_words">{card.description}</span> : null}
		</div>
	)
}

// every kind, all of one width. day: where a click puts a new one, in words; period: whose the picture is, in words; onAdd(kind, day): a new one, on that day when it was
// dragged there; onNewKind: a plus after them makes a kind
export function Kinds({ calendar, day, period, onAdd, onNewKind }) {
	function onKeyDown(event, sticker) {
		if (["Enter", " "].includes(event.key)) {
			event.preventDefault()
			onAdd(sticker.name)
		} else {
			// not ours
		}
	}
	return (
		<div className="kinds" role="toolbar" aria-label="Stickers">
			{calendar.stickers.map((sticker) => (
				<div
					key={sticker.name}
					className="note"
					role="button"
					tabIndex={0}
					style={{ backgroundColor: paperOf(sticker.colour), color: inkOn(paperOf(sticker.colour)) }}
					title={day === period ? `Drag onto the picture, or click, for ${period}` : `Drag onto a day, or onto the picture for ${period}, or click for ${day}`}
					onPointerDown={(event) => dragSticker(event, (on) => onAdd(sticker.name, on))}
					onClick={() => onAdd(sticker.name)}
					onKeyDown={(event) => onKeyDown(event, sticker)}
				>
					<StickerIcon icon={sticker.icon} pictures={calendar.pictures} />
					<span className="note_title">{sticker.name}</span>
				</div>
			))}
			{onNewKind ? (
				<button className="note new_kind" title="New Sticker" aria-label="New Sticker" onClick={onNewKind}>
					<Icon name="plus" />
				</button>
			) : null}
		</div>
	)
}
