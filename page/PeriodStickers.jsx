// page/PeriodStickers.jsx: the stickers of the year, the month or the week shown, on the side the picture has to itself.
import { cardsOn } from "./look.js"
import { Note } from "./Note.jsx"
import "./PeriodStickers.css"

// onSticker(period, place): one opens
export function PeriodStickers({ calendar, period, change, onSticker }) {
	const cards = cardsOn(calendar, period)
	return cards.length > 0 ? (
		<div className="period_stickers roomy">
			{cards.map((card, index) => (
				<Note
					key={index}
					calendar={calendar}
					card={card}
					change={change}
					tabIndex={0}
					onOpen={() => onSticker(period, index)}
				/>
			))}
		</div>
	) : null
}
