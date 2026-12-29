// page/Dialog.jsx: a box over the calendar, moved by its title; its buttons stand at the right, Escape or a press
// beside it closes it.
import { useEffect, useRef, useState } from "react"
import { Icon } from "./Icon.jsx"
import "./Dialog.css"

function between(least, value, most) {
	return Math.max(least, Math.min(most, value))
}

// the title drags the box, all of the title staying in the window
function useDrag($box) {
	const [offset, setOffset] = useState({ x: 0, y: 0 })
	const held = useRef(undefined)
	function onPointerDown(event) {
		if (event.button === 0 && event.target.closest("button, input, textarea") === null) {
			event.currentTarget.setPointerCapture(event.pointerId)
			const box = $box.current.getBoundingClientRect()
			const title = event.currentTarget.getBoundingClientRect()
			held.current = {
				x: event.clientX - offset.x,
				y: event.clientY - offset.y,
				left: offset.x - box.left,
				right: offset.x + innerWidth - box.right,
				top: offset.y - box.top,
				bottom: offset.y + innerHeight - title.bottom,
			}
		} else {
			// a button in the title
		}
	}
	function onPointerMove(event) {
		const hold = held.current
		if (hold) {
			setOffset({
				x: between(hold.left, event.clientX - hold.x, hold.right),
				y: between(hold.top, event.clientY - hold.y, hold.bottom),
			})
		} else {
			// not held
		}
	}
	function release() {
		held.current = undefined
	}
	return { offset, handlers: { onPointerDown, onPointerMove, onPointerUp: release, onPointerCancel: release } }
}

function CloseButton({ onClose }) {
	return (
		<button className="plain" title="Close (Escape)" aria-label="Close" onClick={onClose}>
			<Icon name="x" />
		</button>
	)
}

// head: what stands in place of the title; paper, ink: the colour under it and of its words; onPressBeside: where a press beside the box
// does something else than close it
export function Dialog({ title, className, head, paper, ink, onClose, onPressBeside = onClose, actions, children }) {
	const $box = useRef(null)
	const { offset, handlers } = useDrag($box)
	// unless a field in it took the focus already
	useEffect(() => ($box.current.contains(document.activeElement) ? undefined : $box.current.focus()), [])
	function onPress(event) {
		if (event.target === event.currentTarget) {
			onPressBeside?.()
		} else {
			// in the box
		}
	}
	return (
		<div className="over" onPointerDown={onPress}>
			<div
				className={`dialog ${className ?? ""}`}
				role="dialog"
				aria-modal="true"
				aria-label={title}
				tabIndex={-1}
				ref={$box}
				style={{
					"--given-ink": ink,
					"--given-paper": paper,
					transform: `translate(${offset.x}px, ${offset.y}px)`,
				}}
			>
				<header {...handlers} style={{ backgroundColor: paper, color: ink }}>
					{head ?? <h2>{title}</h2>}
					{onClose ? <CloseButton onClose={onClose} /> : null}
				</header>
				<div className="dialog_content">{children}</div>
				{actions ? <footer className="actions">{actions}</footer> : null}
			</div>
		</div>
	)
}
