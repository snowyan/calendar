// page/TimeChoice.jsx: a sticker's time, picked and never typed: the button says it, and opens two wheels as the iPhone has them,
// the hours and the minutes by five, the chosen ones in the middle. A time of other minutes, written into the file by hand, stands on its
// wheel and stays until the minutes are moved.
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Icon } from "./Icon.jsx"
import { PopupButton } from "./Popup.jsx"
import "./TimeChoice.css"

const HOURS = Array.from({ length: 24 }, (none, hour) => String(hour).padStart(2, "0"))
const MINUTES = Array.from({ length: 12 }, (none, index) => String(index * 5).padStart(2, "0"))
// where the wheels rest while there is no time
const FIRST_TIME = "09:00"
// the height of a value on a wheel, as in TimeChoice.css
const HEIGHT = 32
// how long a wheel has stood still before its value counts
const REST = 120
const STEPS = { ArrowUp: -1, ArrowDown: 1 }

// how a value leans away and fades, by how far from the middle it is
function lean($wheel) {
	const middle = $wheel.scrollTop / HEIGHT
	for (const [index, $value] of [...$wheel.children].entries()) {
		const away = Math.max(-3, Math.min(3, index - middle))
		$value.style.setProperty("--away", away)
		$value.style.setProperty("--far", Math.abs(away))
	}
}

// a mouse wheel's notch, not the fingers on a trackpad: whole lines, or whole steps of 120
function isNotch(event) {
	return event.deltaMode !== 0 || (event.wheelDeltaY !== 0 && event.wheelDeltaY % 120 === 0)
}

// values run round, so they stand three times in a row and the wheel rests in the middle row. first: the one it opens on; onPick(value):
// it came to rest on another one, or one was pressed
function Wheel({ label, values, first, onPick }) {
	const count = values.length
	const $wheel = useRef(null)
	// the place, among all three rows, of the value it rests on or rolls to
	const place = useRef(count + values.indexOf(first))
	const [shown, setShown] = useState(first)
	const timer = useRef(0)
	const latest = useRef({})

	function pick(next) {
		place.current = next
		setShown(values[next % count])
		onPick(values[next % count])
	}

	// the same value in the middle row, which looks no different
	function toMiddle() {
		const middle = count + (place.current % count)
		if (middle !== place.current) {
			$wheel.current.scrollTop += (middle - place.current) * HEIGHT
			place.current = middle
		} else {
			// there already
		}
	}

	function roll(next) {
		const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches
		pick(next)
		$wheel.current.scrollTo({ top: next * HEIGHT, behavior: isStill ? "auto" : "smooth" })
	}

	function step(by) {
		toMiddle()
		roll(place.current + by)
	}

	// scrolled by hand and now still
	function onRest() {
		const next = Math.round($wheel.current.scrollTop / HEIGHT)
		if (next !== place.current) {
			pick(next)
		} else {
			// where it was, or where it was rolled to
		}
		toMiddle()
	}

	function onScroll() {
		lean($wheel.current)
		clearTimeout(timer.current)
		timer.current = setTimeout(() => latest.current.onRest(), REST)
	}

	latest.current = { onRest, step }
	useLayoutEffect(() => {
		$wheel.current.scrollTop = place.current * HEIGHT
		lean($wheel.current)
		function onWheel(event) {
			if (isNotch(event)) {
				event.preventDefault()
				latest.current.step(Math.sign(event.deltaY))
			} else {
				// the engine scrolls and snaps
			}
		}
		$wheel.current.addEventListener("wheel", onWheel, { passive: false })
		return () => clearTimeout(timer.current)
	}, [])

	function onKeyDown(event) {
		if (STEPS[event.key] !== undefined) {
			event.preventDefault()
			step(STEPS[event.key])
		} else {
			// Left, Right and Enter are the box's, Escape the popup's
		}
	}

	return (
		<div
			className="wheel"
			ref={$wheel}
			role="spinbutton"
			tabIndex={0}
			aria-label={label}
			aria-valuenow={Number(shown)}
			aria-valuetext={shown}
			onScroll={onScroll}
			onKeyDown={onKeyDown}
		>
			{[...values, ...values, ...values].map((value, index) => (
				<div key={index} className="wheel_value" aria-hidden="true" onClick={() => roll(index)}>
					<span>{value}</span>
				</div>
			))}
		</div>
	)
}

// time: "14:30" or ""; onDone(): the picking is over
function TimeBox({ time, onTime, onDone }) {
	const [hour, minute] = (time || FIRST_TIME).split(":")
	const chosen = useRef({ hour, minute })
	const written = useRef(time)
	const $box = useRef(null)
	// those of the opening, so a wheel keeps its values while it is open
	const [minutes] = useState(() => [...new Set([...MINUTES, minute])].toSorted())
	const wheels = () => [...$box.current.querySelectorAll(".wheel")]
	useEffect(() => wheels()[0].focus({ preventScroll: true }), [])

	function write() {
		const next = `${chosen.current.hour}:${chosen.current.minute}`
		if (next !== written.current) {
			written.current = next
			onTime(next)
		} else {
			// as it is in the file
		}
	}

	function onPick(part, value) {
		chosen.current[part] = value
		write()
	}

	function onNoTime() {
		onTime("")
		onDone()
	}

	function onKeyDown(event) {
		const isOnWheel = event.target.classList.contains("wheel")
		if (isOnWheel && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
			event.preventDefault()
			wheels()[event.key === "ArrowLeft" ? 0 : 1].focus({ preventScroll: true })
		} else if (isOnWheel && event.key === "Enter") {
			event.preventDefault()
			write()
			onDone()
		} else {
			// Up and Down are the wheel's, Escape the popup's
		}
	}

	return (
		<div className="time_box" ref={$box} onKeyDown={onKeyDown}>
			<div className="wheels">
				<Wheel label="Hour" values={HOURS} first={hour} onPick={(value) => onPick("hour", value)} />
				<Wheel label="Minute" values={minutes} first={minute} onPick={(value) => onPick("minute", value)} />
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
