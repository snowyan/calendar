// page/dragSticker.js: a sticker held with the mouse goes along with it, lifted off the paper, until it is let go over a day,
// or over the side the picture has to itself, which is the month's, the week's or on the cover the year's; let go elsewhere, or on Escape, it goes back where it was. A press without a move stays a click.
const LEAST_MOVE = 4
const BACK = 180

const PLACES = ".day[data-day], .drop[data-day]"
// what lies over the picture and is no place for a sticker
const NO_PLACE = ".kinds, .toolbar, .over"

// a quote lies over the picture and takes nothing itself: what is under it does
function placeAt(x, y) {
	const $top = document.elementFromPoint(x, y)
	const $under = $top?.closest(".quote") ? document.elementsFromPoint(x, y).find(($each) => $each.matches(PLACES)) : undefined
	return $top?.closest(NO_PLACE) ? undefined : ($under ?? $top?.closest(PLACES) ?? undefined)
}

// a picture of it on top of everything, as wide as it is and with its words broken as they are
function liftedFrom($sticker, box) {
	const $lifted = document.createElement("div")
	$lifted.className = `lifted${$sticker.closest(".roomy") ? " roomy" : ""}`
	Object.assign($lifted.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px` })
	const $copy = $sticker.cloneNode(true)
	$copy.style.fontSize = getComputedStyle($sticker).fontSize
	$lifted.append($copy)
	document.body.append($lifted)
	return $lifted
}

// on a sticker's onPointerDown; onDay(day): it was let go over that day, or that year, month or week (format/periods.js)
export function dragSticker(event, onDay) {
	const $sticker = event.currentTarget
	const from = { x: event.clientX, y: event.clientY }
	const listening = new AbortController()
	let $lifted
	let $day

	function under($next) {
		$day?.classList.remove("under")
		$next?.classList.add("under")
		$day = $next
	}

	function onMove(moved) {
		const x = moved.clientX - from.x
		const y = moved.clientY - from.y
		if ($lifted === undefined && Math.hypot(x, y) >= LEAST_MOVE) {
			$lifted = liftedFrom($sticker, $sticker.getBoundingClientRect())
			$sticker.classList.add("away")
			$sticker.setPointerCapture(event.pointerId)
		} else {
			// up already, or not moved enough
		}
		if ($lifted) {
			$lifted.style.translate = `${x}px ${y}px`
			under(placeAt(moved.clientX, moved.clientY))
		} else {
			// still a press
		}
	}

	async function goBack() {
		const $gone = $lifted
		await $gone.animate({ rotate: "0deg", translate: "0 0" }, { duration: BACK, easing: "ease-out", fill: "forwards" }).finished
		$gone.remove()
		$sticker.classList.remove("away")
	}

	// the press that ends a drag is no click
	function dropClick() {
		const once = new AbortController()
		addEventListener("click", (click) => click.stopPropagation(), { capture: true, signal: once.signal })
		setTimeout(() => once.abort(), 50)
	}

	function end(isDropped) {
		const day = $day?.dataset.day
		listening.abort()
		under(undefined)
		if ($lifted === undefined) {
			// a click
		} else if (isDropped && day !== undefined) {
			dropClick()
			$lifted.remove()
			$sticker.classList.remove("away")
			onDay(day)
		} else {
			dropClick()
			goBack()
		}
	}

	function onKey(key) {
		if (key.key === "Escape" && $lifted) {
			key.stopImmediatePropagation()
			end(false)
		} else {
			// not ours
		}
	}

	if (event.button === 0) {
		const { signal } = listening
		addEventListener("pointermove", onMove, { signal })
		addEventListener("pointerup", () => end(true), { signal })
		addEventListener("pointercancel", () => end(false), { signal })
		addEventListener("keydown", onKey, { capture: true, signal })
	} else {
		// the other buttons are the system's
	}
}
