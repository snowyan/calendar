// page/StickerClip.jsx: the paper clip on the side the picture has to itself: pressed, it lays out the kinds of stickers, to drag onto
// a day or onto the picture, and a plus that makes a new kind.
import { Icon } from "./Icon.jsx"
import { Kinds } from "./Note.jsx"
import "./StickerClip.css"

export function StickerClip({ calendar, day, period, isOpen, onOpen, onAdd, onNewKind }) {
	return (
		<div className="clip">
			<button
				className="clip_button"
				title="Stickers"
				aria-label="Stickers"
				aria-expanded={isOpen}
				onClick={() => onOpen(!isOpen)}
			>
				<Icon name="paperclip" />
			</button>
			{isOpen ? <Kinds calendar={calendar} day={day} period={period} onAdd={onAdd} onNewKind={onNewKind} /> : null}
		</div>
	)
}
