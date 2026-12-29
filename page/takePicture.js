// page/takePicture.js: a photo file as a canvas, and the part of it that is kept as a JPEG small enough for a calendar.
const MOST_SIDE = 1600
const MOST_PIXELS = 4000
const QUALITY = 0.82

function drawn($picture, from, width) {
	const $canvas = document.createElement("canvas")
	$canvas.width = Math.round(width)
	$canvas.height = Math.round((width * from.height) / from.width)
	$canvas
		.getContext("2d")
		.drawImage($picture, from.left, from.top, from.width, from.height, 0, 0, $canvas.width, $canvas.height)
	return $canvas
}

export async function openPicture(file) {
	const address = URL.createObjectURL(file)
	const $picture = new Image()
	$picture.src = address
	await $picture.decode()
	const { naturalWidth: width, naturalHeight: height } = $picture
	const $canvas = drawn($picture, { left: 0, top: 0, width, height }, width * Math.min(1, MOST_PIXELS / Math.max(width, height)))
	URL.revokeObjectURL(address)
	return $canvas
}

// crop: { left, top, width, height } → the bytes of a JPEG, as base64
export function croppedPicture($photo, crop) {
	return drawn($photo, crop, crop.width * Math.min(1, MOST_SIDE / Math.max(crop.width, crop.height))).toDataURL("image/jpeg", QUALITY).split(",")[1]
}

export function wholePicture($photo) {
	const { width, height } = $photo
	return croppedPicture($photo, { left: 0, top: 0, width, height })
}
