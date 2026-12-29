// page/KindDialog.jsx: a new kind of sticker: its name written on the sticker itself, its icon and its colour picked under it.
import { useState } from "react"
import { createPortal } from "react-dom"
import { inkOn, PALETTE } from "../format/colours.js"
import { withStickerAdded } from "../format/stickers.js"
import { Dialog } from "./Dialog.jsx"
import { Icon, StickerIcon } from "./Icon.jsx"
import { IconChoice } from "./IconChoice.jsx"
import { Palette } from "./Palette.jsx"
import "./KindDialog.css"

export function KindDialog({ calendar, change, onClose }) {
	const [name, setName] = useState("")
	const [icon, setIcon] = useState("star")
	const [colour, setColour] = useState(PALETTE[2])
	const written = name.trim()
	const isTaken = calendar.stickers.some((sticker) => sticker.name.toLowerCase() === written.toLowerCase())
	const isReady = written !== "" && !isTaken

	function create() {
		if (isReady) {
			change((text) => withStickerAdded(text, { name: written, icon: `lucide-${icon}`, colour }))
			onClose()
		} else {
			// no name yet, or another one's
		}
	}

	const head = (
		<div className="written">
			<StickerIcon icon={`lucide-${icon}`} pictures={{}} />
			<input
				type="text"
				autoFocus
				aria-label="Name"
				placeholder="Name"
				value={name}
				onChange={(event) => setName(event.target.value)}
				onKeyDown={(event) => (event.key === "Enter" && !event.nativeEvent.isComposing ? create() : undefined)}
			/>
		</div>
	)
	const actions = (
		<button className="button main" disabled={!isReady} onClick={create}>
			<Icon name="plus" /> Add Sticker
		</button>
	)
	// over the settings it was opened in: Escape closes this box alone
	function onKeyDown(event) {
		if (event.key === "Escape") {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			onClose()
		} else {
			// a letter
		}
	}

	return createPortal(
		<div onKeyDown={onKeyDown}>
			<Dialog
				title="New Sticker"
				className="kind_dialog"
				paper={colour}
				ink={inkOn(colour)}
				head={head}
				actions={actions}
				onClose={onClose}
			>
				{isTaken ? <p className="problem">There is a sticker with this name.</p> : null}
				<IconChoice value={icon} onIcon={setIcon} />
				<Palette value={colour} onColour={setColour} />
			</Dialog>
		</div>,
		document.body,
	)
}
