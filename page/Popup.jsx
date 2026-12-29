// page/Popup.jsx: a button that opens a small box in place, over what lies round it: nothing is pushed aside. The button again, Escape or
// a press elsewhere closes it.
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import "./Popup.css"

const GAP = 6

// under its button, or over it where there is no room, all of it in the window
function placeBy($button, $box) {
	const button = $button.getBoundingClientRect()
	const { offsetHeight: height, offsetWidth: width } = $box
	const under = button.bottom + GAP
	const top = under + height + GAP <= innerHeight ? under : button.top - GAP - height
	return { left: Math.max(GAP, Math.min(button.left, innerWidth - width - GAP)), top: Math.max(GAP, top) }
}

function Box({ $button, label, onClose, children }) {
	const $box = useRef(null)
	const [place, setPlace] = useState({ left: 0, top: 0 })
	useLayoutEffect(() => setPlace(placeBy($button.current, $box.current)), [])
	useEffect(() => {
		function onPress(event) {
			const isOurs = $box.current.contains(event.target) || $button.current.contains(event.target)
			if (!isOurs) {
				onClose()
			} else {
				// in the box, or its button, which closes it itself
			}
			// beside the settings: this box alone closes
			if (!isOurs && event.target.classList.contains("over")) {
				event.stopPropagation()
			} else {
				// pressed as ever
			}
		}
		function onKey(event) {
			if (event.key === "Escape") {
				event.stopImmediatePropagation()
				onClose()
				$button.current.focus()
			} else {
				// not ours
			}
		}
		const listening = new AbortController()
		addEventListener("pointerdown", onPress, { capture: true, signal: listening.signal })
		addEventListener("keydown", onKey, { capture: true, signal: listening.signal })
		return () => listening.abort()
	}, [])
	return createPortal(
		<div className="popup" role="dialog" aria-label={label} ref={$box} style={place}>
			{children}
		</div>,
		document.body,
	)
}

// box: what stands in the box, a function of close() and of focusButton()
export function PopupButton({ className, label, box, children }) {
	const [isOpen, setIsOpen] = useState(false)
	const $button = useRef(null)
	const close = () => setIsOpen(false)
	return (
		<>
			<button
				className={className}
				ref={$button}
				aria-label={label}
				aria-expanded={isOpen}
				title={label}
				onClick={() => setIsOpen(!isOpen)}
			>
				{children}
			</button>
			{isOpen ? (
				<Box $button={$button} label={label} onClose={close}>
					{box(close, () => $button.current.focus())}
				</Box>
			) : null}
		</>
	)
}
