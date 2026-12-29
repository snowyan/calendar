// page/EditedText.jsx: a field whose words are written into the file when one stops typing, presses Enter or leaves it.
import { useEffect, useRef, useState } from "react"

const PAUSE = 500

// onEnter: what Enter does once the words are written, in a long field Enter with Cmd or Ctrl
export function EditedText({ value, label, isLong, isFresh, onText, onEnter }) {
	const [draft, setDraft] = useState(value)
	const timer = useRef(0)
	const latest = useRef({ draft: value, value, onText })
	latest.current = { draft, value, onText }

	function write() {
		clearTimeout(timer.current)
		if (latest.current.draft !== latest.current.value) {
			latest.current.onText(latest.current.draft)
		} else {
			// as it is in the file
		}
	}

	// another program's words; what one is typing here stays as it is, with the space or the line just begun at its end
	useEffect(() => {
		if (latest.current.draft.trim() !== value.trim()) {
			clearTimeout(timer.current)
			setDraft(value)
		} else {
			// these words, written from here
		}
	}, [value])
	useEffect(() => write, [])

	function onChange(event) {
		setDraft(event.target.value)
		clearTimeout(timer.current)
		timer.current = setTimeout(write, PAUSE)
	}

	function onKeyDown(event) {
		const isEnter = event.key === "Enter" && !event.nativeEvent.isComposing
		if (isEnter && (!isLong || event.metaKey || event.ctrlKey)) {
			event.preventDefault()
			write()
			onEnter?.()
		} else {
			// a letter, or a new line
		}
	}

	const shared = {
		value: draft,
		"aria-label": label,
		placeholder: label,
		autoFocus: isFresh,
		onChange,
		onKeyDown,
		onBlur: write,
	}
	return isLong ? (
		<textarea rows={1} {...shared} />
	) : (
		<input type="text" {...shared} onFocus={(event) => (isFresh ? event.target.select() : undefined)} />
	)
}
