// format/crop.js: which part of a photo stands behind the calendar. A frame of the page's shape lies on the photo: zoom 1 is the
// largest that fits, x and y its middle in the photo's own pixels.
export const SHAPE = 3 / 2
export const MOST_ZOOM = 4

function between(least, value, most) {
	return Math.max(least, Math.min(most, value))
}

// { left, top, width, height } of the frame, all of it on the photo
export function cropOf(photo, { zoom, x, y }) {
	const width = Math.min(photo.width, photo.height * SHAPE) / zoom
	const height = width / SHAPE
	return {
		left: between(0, x - width / 2, photo.width - width),
		top: between(0, y - height / 2, photo.height - height),
		width,
		height,
	}
}

// the frame moved or zoomed, its middle kept where the frame really is, so it never sticks at an edge
export function moved(photo, frame, changes) {
	const next = { ...frame, ...changes, zoom: between(1, changes.zoom ?? frame.zoom, MOST_ZOOM) }
	const { left, top, width, height } = cropOf(photo, next)
	return { zoom: next.zoom, x: left + width / 2, y: top + height / 2 }
}

// where in the frame the photo is seen without the calendar on it, 0 to 1 each way. look: { place, area }
export function clearMiddle({ place, area }) {
	const half = area / 200
	const middles = { left: [half, 0.5], right: [1 - half, 0.5], top: [0.5, half], bottom: [0.5, 1 - half] }
	return area > 0 ? middles[place] : [0.5, 0.5]
}

// the largest frame that brings the subject, a point of the photo, as near as it can to where the photo is clear
export function frameOn(photo, subject, look) {
	const [across, down] = clearMiddle(look)
	const { width, height } = cropOf(photo, { zoom: 1, x: 0, y: 0 })
	return moved(photo, { zoom: 1, x: subject.x + (0.5 - across) * width, y: subject.y + (0.5 - down) * height }, {})
}
