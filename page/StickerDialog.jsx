// page/StickerDialog.jsx: one sticker in a box of its own: the sticker itself to write on, all of it in its
// colour: the title, the note as wide as the box, its kind, its time and its day, and with a time two alarms.
import { ALARM_CHOICES, timeOf } from "../format/alarms.js"
import { withCardChanged, withoutCard } from "../format/cards.js"
import { INK, inkOn } from "../format/colours.js"
import { isDay } from "../format/days.js"
import { Dialog } from "./Dialog.jsx"
import { EditedText } from "./EditedText.jsx"
import { Icon } from "./Icon.jsx"
import { stickerOf } from "./look.js"
import { native } from "./native.js"
import "./StickerDialog.css"

// "14:30", also typed as "1430" or "9.05" → "14:30"; "" takes the time away; undefined for a time not yet whole
function timeTyped(words) {
	const found = /^(\d{1,2})[:.](\d{2})$|^(\d{2})(\d{2})$/.exec(words.trim())
	const time = found ? timeOf(`${found[1] ?? found[3]}:${found[2] ?? found[4]}`) : ""
	return time !== "" || words.trim() === "" ? time : undefined
}

// the alarm's own words, also ones written into the file by hand
function AlarmChoice({ label, value, onAlarm }) {
	const isOwn = value !== "" && !ALARM_CHOICES.some(([words]) => words === value)
	return (
		<label title={label}>
			<Icon name="bell" />
			<select aria-label={label} value={value} onChange={(event) => onAlarm(event.target.value)}>
				<option value="">{label}</option>
				{ALARM_CHOICES.map(([words, shown]) => (
					<option key={words} value={words}>
						{shown}
					</option>
				))}
				{isOwn ? <option>{value}</option> : null}
			</select>
		</label>
	)
}

// isFresh: just made, its title is written first; onMoved(day): it goes to another day
export function StickerDialog({ calendar, card, change, isFresh, onMoved, onClose }) {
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

	// without a time there is nothing to ring before
	function onTime(words) {
		const time = timeTyped(words)
		if (time !== undefined) {
			write(time === "" ? { time, alarm: "", secondAlarm: "" } : { time })
		} else {
			// half typed
		}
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
			className={`sticker_dialog ${inkOn(paper) === INK ? "" : "dark_sticker"} ${card.time !== "" ? "timed" : ""}`}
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
			{card.time !== "" ? (
				<div className="alarms">
					<AlarmChoice label="1st Alarm" value={card.alarm} onAlarm={(alarm) => onAlarm({ alarm })} />
					<AlarmChoice label="2nd Alarm" value={card.secondAlarm} onAlarm={(secondAlarm) => onAlarm({ secondAlarm })} />
				</div>
			) : null}
			<div className="kind_and_day">
				<select aria-label="Kind" value={card.sticker} onChange={(event) => write({ sticker: event.target.value })}>
					{(kinds.includes(card.sticker) ? kinds : [card.sticker, ...kinds]).map((name) => (
						<option key={name}>{name}</option>
					))}
				</select>
				<EditedText value={card.time} label="Time" onText={onTime} onEnter={onClose} />
				<input
					type="date"
					aria-label="Day"
					value={card.day}
					onChange={onDay}
					onKeyDown={(event) => (event.key === "Enter" ? onClose() : undefined)}
				/>
			</div>
		</Dialog>
	)
}
