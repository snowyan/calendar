// page/QuoteView.jsx: the quote of the cover or of a month, on its picture. Held it is moved, and the arrows move it once it has the
// focus; where it is let go is written into the file.
import { useLayoutEffect, useRef, useState } from "react"
import { styleOf } from "../format/parts.js"
import { COVER } from "../format/monthPictures.js"
import { QUOTE_SIZES, quoteFamily, quoteLook, quoteOf, withQuotePlace } from "../format/quotes.js"
import { chosenStyle } from "./look.js"
import { weightNumber } from "./systemFonts.js"
import { colourOf } from "../format/colours.js"
import "./QuoteView.css"

const STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function within(share) {
	return Math.round(Math.max(0, Math.min(100, share)) * 10) / 10
}

// a long quote in large letters is drawn smaller until all of it is in the window
const LEAST_FIT = 0.3

function fitIn($quote) {
	const { clientWidth, clientHeight } = $quote.offsetParent
	let fit = 1
	$quote.style.setProperty("--fit", fit)
	while (fit > LEAST_FIT && ($quote.offsetHeight > clientHeight || $quote.scrollWidth > clientWidth)) {
		fit *= 0.95
		$quote.style.setProperty("--fit", fit)
	}
}

// page: a day of the month, or the cover; photo: what lies behind it (look.js). Without a photo's own room it would lie on the days: none then
export function QuoteView({ calendar, page, photo, change }) {
	const quote = page === COVER || photo.area > 0 ? quoteOf(calendar, page) : undefined
	const { size, weight, ...look } = quoteLook(calendar.parts, page, photo.place)
	const [moved, setMoved] = useState(undefined)
	const $quote = useRef(null)
	const held = useRef(undefined)
	const place = moved ?? { across: Number(look.across), down: Number(look.down) }

	useLayoutEffect(() => {
		function fit() {
			if ($quote.current) {
				fitIn($quote.current)
			} else {
				// no quote here
			}
		}
		fit()
		window.addEventListener("resize", fit)
		return () => window.removeEventListener("resize", fit)
	}, [quote?.words, quote?.author, look.font, weight, size])

	function write(next) {
		change((text) => withQuotePlace(text, calendar.parts, page, next))
		setMoved(undefined)
	}

	function onPointerDown(event) {
		if (event.button === 0) {
			const { offsetWidth, offsetHeight, offsetParent } = $quote.current
			event.currentTarget.setPointerCapture(event.pointerId)
			held.current = {
				x: event.clientX,
				y: event.clientY,
				place,
				width: Math.max(1, offsetParent.clientWidth - offsetWidth),
				height: Math.max(1, offsetParent.clientHeight - offsetHeight),
			}
		} else {
			// another button
		}
	}

	function onPointerMove(event) {
		const hold = held.current
		if (hold) {
			setMoved({
				across: within(hold.place.across + ((event.clientX - hold.x) / hold.width) * 100),
				down: within(hold.place.down + ((event.clientY - hold.y) / hold.height) * 100),
			})
		} else {
			// not held
		}
	}

	function release() {
		held.current = undefined
		if (moved) {
			write(moved)
		} else {
			// pressed only
		}
	}

	function onKeyDown(event) {
		if (STEPS[event.key]) {
			const [across, down] = STEPS[event.key]
			event.preventDefault()
			write({ across: within(place.across + across), down: within(place.down + down) })
		} else {
			// the page's
		}
	}

	return quote ? (
		<div className="quote_ground">
			<figure
				ref={$quote}
				className="quote"
				style={{
					...styleOf(look, calendar.pictures),
					...chosenStyle(colourOf(look.colour)),
					fontFamily: quoteFamily(look.font),
					fontWeight: weightNumber(look.font, weight),
					"--across": place.across,
					"--down": place.down,
					"--scale": QUOTE_SIZES[size] ?? 1,
				}}
				tabIndex={0}
				title="Drag to Move"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={release}
				onPointerCancel={release}
				onKeyDown={onKeyDown}
			>
				<blockquote>{quote.words}</blockquote>
				{quote.author !== "" ? <figcaption>{quote.author}</figcaption> : null}
			</figure>
		</div>
	) : null
}
