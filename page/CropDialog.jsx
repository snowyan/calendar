// page/CropDialog.jsx: the part of a photo that stands behind the calendar: the photo is moved and zoomed under a frame of the page's
// shape. It begins on what the photo shows, found on this computer (smartcrop: skin, edges, strong colours), in the part the
// calendar leaves clear.
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import smartcrop from "smartcrop"
import { cropOf, frameOn, MOST_ZOOM, moved } from "../format/crop.js"
import { Dialog } from "./Dialog.jsx"
import { Icon } from "./Icon.jsx"
import "./CropDialog.css"

const STEP = 0.02
const STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

// the middle of the square that holds the most to look at
async function subjectOf($photo) {
	const middle = { x: $photo.width / 2, y: $photo.height / 2 }
	try {
		const { topCrop } = await smartcrop.crop($photo, { width: 100, height: 100, minScale: 0.5, ruleOfThirds: false })
		middle.x = topCrop.x + topCrop.width / 2
		middle.y = topCrop.y + topCrop.height / 2
	} catch (error) {
		console.warn(error)
	}
	return middle
}

// photo: a canvas; look: { place, area }, where the calendar leaves the photo clear; onCrop({ left, top, width, height })
export function CropDialog({ photo, look, onCrop, onClose }) {
	const [frame, setFrame] = useState(undefined)
	const $view = useRef(null)
	const $canvas = useRef(null)
	const held = useRef(undefined)
	useEffect(() => {
		subjectOf(photo).then((subject) => setFrame(frameOn(photo, subject, look)))
	}, [photo])

	useEffect(() => {
		if (frame) {
			const { left, top, width, height } = cropOf(photo, frame)
			const $drawn = $canvas.current
			$drawn.getContext("2d").drawImage(photo, left, top, width, height, 0, 0, $drawn.width, $drawn.height)
		} else {
			// being looked at
		}
	}, [frame])

	// how many of the photo's pixels one of the screen's is
	function scale() {
		return cropOf(photo, frame).width / $view.current.clientWidth
	}

	function onPointerDown(event) {
		if (frame && event.button === 0) {
			event.currentTarget.setPointerCapture(event.pointerId)
			held.current = { x: event.clientX, y: event.clientY, frame, scale: scale() }
		} else {
			// not yet, or another button
		}
	}

	function onPointerMove(event) {
		const hold = held.current
		if (hold) {
			const x = hold.frame.x - (event.clientX - hold.x) * hold.scale
			const y = hold.frame.y - (event.clientY - hold.y) * hold.scale
			setFrame(moved(photo, hold.frame, { x, y }))
		} else {
			// not held
		}
	}

	function release() {
		held.current = undefined
	}

	function onWheel(event) {
		setFrame((before) => (before ? moved(photo, before, { zoom: before.zoom * Math.exp(-event.deltaY / 400) }) : before))
	}

	function onKeyDown(event) {
		if (event.key === "Escape") {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			onClose()
		} else if (STEPS[event.key] && frame && event.target === $view.current) {
			event.preventDefault()
			const [across, down] = STEPS[event.key]
			const step = cropOf(photo, frame).width * STEP
			setFrame(moved(photo, frame, { x: frame.x + across * step, y: frame.y + down * step }))
		} else {
			// a button's
		}
	}

	const actions = (
		<>
			<button className="button" onClick={onClose}>
				<Icon name="undo-2" /> Cancel
			</button>
			<button className="button main" disabled={!frame} onClick={() => onCrop(cropOf(photo, frame))}>
				<Icon name="save" /> Save
			</button>
		</>
	)
	return createPortal(
		<div onKeyDown={onKeyDown}>
			<Dialog title="Move and Zoom the Photo" className="crop_dialog" actions={actions} onPressBeside={() => undefined}>
				<div
					className="crop_view"
					ref={$view}
					tabIndex={0}
					aria-label="Photo, moved with the arrows"
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={release}
					onPointerCancel={release}
					onWheel={onWheel}
				>
					<canvas ref={$canvas} width={1200} height={800} />
					{look.area > 0 ? (
						<div className={`crop_calendar at_${look.place}`} style={{ "--area": `${look.area}%` }}>
							<Icon name="calendar-days" /> Calendar
						</div>
					) : null}
				</div>
				<label className="slider">
					<span>Zoom</span>
					<input
						type="range"
						min={1}
						max={MOST_ZOOM}
						step={0.01}
						value={frame?.zoom ?? 1}
						disabled={!frame}
						onChange={(event) => setFrame(moved(photo, frame, { zoom: Number(event.target.value) }))}
					/>
					<b>{Math.round((frame?.zoom ?? 1) * 100)} %</b>
				</label>
			</Dialog>
		</div>,
		document.body,
	)
}
