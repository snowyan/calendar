// page/TimeChoice.jsx: a sticker's time, picked and never typed: the button says it, and opens the day's hours and the minutes by
// five. A time of other minutes, written into the file by hand, stays as it is until another is picked.
import { useEffect, useRef } from "react"
import { Icon } from "./Icon.jsx"
import { PopupButton } from "./Popup.jsx"
import "./TimeChoice.css"

const HOURS = Array.from({ length: 24 }, (none, hour) => String(hour).padStart(2, "0"))
const MINUTES = Array.from({ length: 12 }, (none, index) => String(index * 5).padStart(2, "0"))
const COLUMNS = 6
const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }
// where the keyboard starts while there is no time
const FIRST_HOUR = "09"

// time: "14:30" or ""; onDone(): the picking is over
function TimeBox({ time, onTime, onDone }) {
	const [hour, minute] = time === "" ? ["", ""] : time.split(":")
	const $box = useRef(null)
	// the hours, then the minutes, then No Time
	const buttons = () => [...$box.current.querySelectorAll("button")]
	useEffect(() => buttons()[Number(hour || FIRST_HOUR)].focus(), [])

	// on to the minutes, which can be pressed once there is an hour
	function onHour(next) {
		onTime(`${next}:${minute || "00"}`)
		requestAnimationFrame(() => buttons()[HOURS.length + Math.floor(Number(minute || 0) / 5)].focus())
	}

	function onMinute(next) {
		onTime(`${hour}:${next}`)
		onDone()
	}

	function onNoTime() {
		onTime("")
		onDone()
	}

	function onKeyDown(event) {
		const step = STEPS[event.key]
		if (step !== undefined) {
			event.preventDefault()
			const all = buttons()
			const next = all.indexOf(event.target) + step
			all[next < 0 ? next - step : Math.min(next, all.length - 1)].focus()
		} else {
			// Enter presses, Escape closes (Popup.jsx)
		}
	}

	return (
		<div className="time_box" ref={$box} onKeyDown={onKeyDown}>
			<div className="time_cells" role="group" aria-label="Hour">
				{HOURS.map((each) => (
					<button key={each} className="plain" aria-pressed={each === hour} onClick={() => onHour(each)}>
						{each}
					</button>
				))}
			</div>
			<div className="time_cells" role="group" aria-label="Minute">
				{MINUTES.map((each) => (
					<button key={each} className="plain" aria-pressed={each === minute} disabled={time === ""} onClick={() => onMinute(each)}>
						:{each}
					</button>
				))}
			</div>
			<button className="button" disabled={time === ""} onClick={onNoTime}>
				<Icon name="ban" /> No Time
			</button>
		</div>
	)
}

export function TimeChoice({ time, onTime }) {
	return (
		<PopupButton
			className={`time_choice ${time === "" ? "no_time" : ""}`}
			label="Time"
			box={(close, focusButton) => (
				<TimeBox
					time={time}
					onTime={onTime}
					onDone={() => {
						close()
						focusButton()
					}}
				/>
			)}
		>
			{time || "Time"}
		</PopupButton>
	)
}
