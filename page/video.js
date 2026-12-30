// page/video.js: a short video in the place of a picture: what it rests on is its last frame, taken as a picture, which stands for it
// wherever nothing plays: the settings, the widget, the choice of light or dark words.
import { wholePicture } from "./takePicture.js"

export const VIDEO_FILE = /\.(mp4|mov|webm)$/i
const TYPES = { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" }
// a few seconds are a few MB; the page takes a file whole
export const MOST_VIDEO_BYTES = 30 * 1024 * 1024
// so far before its end that every web view still draws a frame
const BEFORE_END = 0.02

export function videoAddress(bytes, name) {
	return URL.createObjectURL(new Blob([bytes], { type: TYPES[name.split(".").pop().toLowerCase()] }))
}

function happened($video, name) {
	return new Promise((done, failed) => {
		$video.addEventListener(name, done, { once: true })
		$video.addEventListener("error", () => failed(new Error("This video cannot be played here.")), { once: true })
	})
}

// the address of its last frame as a JPEG
export async function lastFrame(address) {
	const $video = document.createElement("video")
	$video.muted = true
	$video.playsInline = true
	$video.preload = "auto"
	const loaded = happened($video, "loadeddata")
	$video.src = address
	await loaded
	const found = happened($video, "seeked")
	$video.currentTime = Math.max(0, $video.duration - BEFORE_END)
	await found
	const $canvas = document.createElement("canvas")
	$canvas.width = $video.videoWidth
	$canvas.height = $video.videoHeight
	$canvas.getContext("2d").drawImage($video, 0, 0)
	return `data:image/jpeg;base64,${wholePicture($canvas)}`
}
