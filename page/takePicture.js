// page/takePicture.js: a photo file as a JPEG small enough to be kept in the calendar's file.
const MOST_PIXELS = 1600
const QUALITY = 0.82

export async function takePicture(file) {
	const address = URL.createObjectURL(file)
	const $picture = new Image()
	$picture.src = address
	await $picture.decode()
	const scale = Math.min(1, MOST_PIXELS / Math.max($picture.naturalWidth, $picture.naturalHeight))
	const $canvas = document.createElement("canvas")
	$canvas.width = Math.round($picture.naturalWidth * scale)
	$canvas.height = Math.round($picture.naturalHeight * scale)
	$canvas.getContext("2d").drawImage($picture, 0, 0, $canvas.width, $canvas.height)
	URL.revokeObjectURL(address)
	return $canvas.toDataURL("image/jpeg", QUALITY)
}
