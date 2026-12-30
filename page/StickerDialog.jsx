// page/StickerDialog.jsx: one sticker in a box of its own: the sticker itself to write on, all of it in its
// colour: the title, the note as wide as the box, its kind, its time and its day, and with a time an alarm, then a second;
// one of a year, a month or a week says which.
import { ALARM_CHOICES } from "../format/alarms.js"
import { withCardChanged, withoutCard } from "../format/cards.js"
import { INK, inkOn } from "../format/colours.js"
import { isDay } from "../format/days.js"
import { periodWords } from "../format/periods.js"
import { Dialog } from "./Dialog.jsx"
import { EditedText } from "./EditedText.jsx"
import { Icon } from "./Icon.jsx"
import { stickerOf } from "./look.js"
import { native } from "./native.js"
import { TimeChoice } from "./TimeChoice.jsx"
import "./StickerDialog.css"

// an alarm the file holds and the list does not offer stands in it while it is the chosen one: written by hand, or "at time"
function AlarmChoice({ label, value, onAlarm }) {
	const isOwn = value !== "" && !ALARM_CHOICES.some(([words]) => words === value)
	return (
		<label title={label}>
			<Icon name="bell" />
			<select aria-label={label} value={value} onChange={(event) => onAlarm(event.target.value)}>
				<option value="">None</option>
				{ALARM_CHOICES.map(([words, shown]) => (
					<option key={words} value={words}>
						{shown}
					</option>
				))}
				{isOwn ? <option value={value}>{value === "at time" ? "At the Time" : value}</option> : null}
			</select>
		</label>
	)
}

// isFresh: just made, its title is written first; onMoved(day): it goes to another day
export function StickerDialog({ calendar, card, change, isFresh, onMoved, onClose }) {
	const kinds = calendar.stickers.map((sticker) => sticker.name)
	const { paper } = stickerOf(calendar, card)
	const isOfDay = isDay(card.day)
	const isTimed = isOfDay && card.time !== ""
	const write = (changes) => change((text) => withCardChanged(text, card, changes))

	function onDay(event) {
		if (isDay(event.target.value)) {
			onMoved(event.target.value)
			write({ day: event.target.value })
		} else {
			// a date half typed
		}
	}

	// without a time there is nothing to ring before
	function onTime(time) {
		write(time === "" ? { time, alarm: "", secondAlarm: "" } : { time })
	}

	// without a first alarm the second one takes its place
	function onFirstAlarm(alarm) {
		onAlarm(alarm === "" ? { alarm: card.secondAlarm, secondAlarm: "" } : { alarm })
	}

	function onAlarm(changes) {
		native.askForAlarms()
		write(changes)
	}

	function remove() {
		onClose()
		change((text) => withoutCard(text, card))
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
			<EditedText value={card.title} label={card.sticker} isFresh={isFresh} onText={(title) => write({ title })} onEnter={onClose} />
			<button className="plain" title="Delete" aria-label="Delete" onClick={remove}>
				<Icon name="trash-2" />
			</button>
		</div>
	)

	return (
		<Dialog
			title="Activity"
			className={`sticker_dialog ${inkOn(paper) === INK ? "" : "dark_sticker"} ${isTimed ? "timed" : ""}`}
			paper={paper}
			ink={inkOn(paper)}
			head={head}
			onClose={onClose}
		>
			<EditedText
				isLong
				value={card.description}
				label="Note"
				onEnter={onClose}
				onText={(description) => write({ description })}
			/>
			{isTimed ? (
				<div className="alarms">
					<AlarmChoice label="1st Alarm" value={card.alarm} onAlarm={onFirstAlarm} />
					{card.alarm !== "" || card.secondAlarm !== "" ? (
						<AlarmChoice label="2nd Alarm" value={card.secondAlarm} onAlarm={(secondAlarm) => onAlarm({ secondAlarm })} />
					) : null}
				</div>
			) : null}
			<div className="kind_and_day">
				<select aria-label="Kind" value={card.sticker} onChange={(event) => write({ sticker: event.target.value })}>
					{(kinds.includes(card.sticker) ? kinds : [card.sticker, ...kinds]).map((name) => (
						<option key={name}>{name}</option>
					))}
				</select>
				{isOfDay ? (
					<>
						<TimeChoice time={card.time} onTime={onTime} />
						<input
							type="date"
							aria-label="Day"
							value={card.day}
							onChange={onDay}
							onKeyDown={(event) => (event.key === "Enter" ? onClose() : undefined)}
						/>
					</>
				) : (
					<span className="period">{periodWords(card.day)}</span>
				)}
			</div>
		</Dialog>
	)
}
