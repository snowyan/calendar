// page/EditedText.jsx: a field whose words are written into the file when one stops typing, presses Enter or leaves it.
import { useEffect, useRef, useState } from "react"

const PAUSE = 500

export function EditedText({ value, label, isLong, isFresh, onText }) {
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

	// another program's words, unless one is typing here
	useEffect(() => {
		clearTimeout(timer.current)
		setDraft(value)
	}, [value])
	useEffect(() => write, [])

	function onChange(event) {
		setDraft(event.target.value)
		clearTimeout(timer.current)
		timer.current = setTimeout(write, PAUSE)
	}

	function onKeyDown(event) {
		if (event.key === "Enter" && !isLong && !event.nativeEvent.isComposing) {
			write()
		} else {
			// a letter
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
