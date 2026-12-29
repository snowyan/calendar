// page/DayPanel.jsx: an open day, a box over the calendar: its holidays and all its stickers. New ones come from the clip.
import { dayWords } from "../format/days.js"
import { Dialog } from "./Dialog.jsx"
import { cardsOn, holidayInk, holidaysOn } from "./look.js"
import { Note } from "./Note.jsx"
import "./DayPanel.css"

export function DayPanel({ calendar, change, day, onClose, onSticker }) {
	return (
		<Dialog title={dayWords(day)} className="day_panel" onClose={onClose}>
			{holidaysOn(calendar, day).map((holiday, index) => (
				<p key={index} className="day_holiday">
					<b style={holidayInk(calendar, holiday)}>{holiday.title}</b> {holiday.country}
				</p>
			))}
			{cardsOn(calendar, day).map((card, index) => (
				<Note
					key={index}
					calendar={calendar}
					card={card}
					change={change}
					isWhole
					tabIndex={0}
					onOpen={() => onSticker(day, index)}
				/>
			))}
		</Dialog>
	)
}
