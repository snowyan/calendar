// page/TextDialog.jsx: the file itself, as text, in the settings' place and of their size: Save writes it into the file, Discard leaves the
// file as it was. A picture kept in the file stands as a few words; a row in the holidays' table is all that makes a day a holiday.
import { useState } from "react"
import { foldPictures, readPictures, unfoldPictures } from "../format/pictures.js"
import { Dialog } from "./Dialog.jsx"
import { Icon } from "./Icon.jsx"
import "./TextDialog.css"

export function TextDialog({ file, onClose }) {
	const folded = foldPictures(file.text)
	const [typed, setTyped] = useState(undefined)
	const isChanged = typed !== undefined && typed !== folded

	function save() {
		if (isChanged) {
			file.change((text) => unfoldPictures(typed, readPictures(text)))
		} else {
			// as it is in the file
		}
		onClose()
	}

	// a slip of the hand loses nothing: what was typed goes by Discard alone
	function leave() {
		if (!isChanged) {
			onClose()
		} else {
			// Save or Discard
		}
	}

	function onKeyDown(event) {
		if (event.key === "Escape") {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			leave()
		} else if (event.key === "Tab" && !event.shiftKey && event.target.tagName === "TEXTAREA") {
			event.preventDefault()
			document.execCommand("insertText", false, "  ")
		} else if (event.key === "s" && (event.metaKey || event.ctrlKey)) {
			event.preventDefault()
			save()
		} else {
			// a letter
		}
	}

	const actions = (
		<>
			<button className="button" onClick={onClose}>
				<Icon name="undo-2" /> Discard
			</button>
			<button className="button main" onClick={save}>
				<Icon name="save" /> Save
			</button>
		</>
	)
	return (
		<div onKeyDown={onKeyDown}>
			<Dialog title="Text" className="text_dialog" actions={actions} onPressBeside={leave}>
				<textarea
					autoFocus
					aria-label="Calendar File"
					spellCheck={false}
					value={typed ?? folded}
					onChange={(event) => setTyped(event.target.value)}
				/>
			</Dialog>
		</div>
	)
}
