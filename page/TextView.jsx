// page/TextView.jsx: the file itself, as text: what is typed is written into the file and drawn again beside it. A
// picture kept in the file stands as a few words; a row in the holidays' table is all that makes a day a holiday.
import { useEffect, useRef, useState } from "react"
import { foldPictures, readPictures, unfoldPictures } from "../format/pictures.js"
import { MonthView } from "./MonthView.jsx"
import "./TextView.css"

const PAUSE = 350

export function TextView(props) {
	const { file } = props
	const folded = foldPictures(file.text)
	const [draft, setDraft] = useState(folded)
	const timer = useRef(0)
	// what was typed and is not in the file yet
	const waiting = useRef(undefined)
	const latest = useRef(file)
	latest.current = file

	function write() {
		clearTimeout(timer.current)
		const typed = waiting.current
		waiting.current = undefined
		if (typed !== undefined) {
			latest.current.change((text) => unfoldPictures(typed, readPictures(text)))
		} else {
			// nothing typed since
		}
	}

	useEffect(() => {
		if (waiting.current === undefined) {
			setDraft(folded)
		} else {
			// being typed in
		}
	}, [folded])
	useEffect(() => write, [])

	function onChange(event) {
		setDraft(event.target.value)
		waiting.current = event.target.value
		clearTimeout(timer.current)
		timer.current = setTimeout(write, PAUSE)
	}

	function onKeyDown(event) {
		if (event.key === "Tab" && !event.shiftKey) {
			event.preventDefault()
			document.execCommand("insertText", false, "  ")
		} else {
			// a letter
		}
	}

	return (
		<div className="text_view">
			<textarea
				aria-label="Calendar File"
				spellCheck={false}
				value={draft}
				onChange={onChange}
				onKeyDown={onKeyDown}
				onBlur={write}
			/>
			<MonthView {...props} />
		</div>
	)
}
