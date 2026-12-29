// page/wordsOn.js: whether words on a picture are best light or dark, by how bright the picture is where they stand.
import { useEffect, useState } from "react"

const SIDE = 24
// of 255: brighter than this and dark words read better
const BRIGHT = 170
const known = {}

// is a point of the small picture, 0 to 1 each way, outside the area the photo has to itself
function isUnderWords(across, down, photo) {
	const area = photo.area / 100
	const outside = { top: down > area, bottom: down < 1 - area, left: across > area, right: across < 1 - area }
	return outside[photo.place]
}

async function brightnessOf(photo) {
	const $picture = new Image()
	$picture.src = photo.picture.slice(5, -2)
	await $picture.decode()
	const $canvas = document.createElement("canvas")
	$canvas.width = SIDE
	$canvas.height = SIDE
	const drawing = $canvas.getContext("2d")
	drawing.drawImage($picture, 0, 0, SIDE, SIDE)
	const { data } = drawing.getImageData(0, 0, SIDE, SIDE)
	const points = Array.from({ length: SIDE * SIDE }, (none, index) => index).filter((index) =>
		isUnderWords((index % SIDE) / SIDE, Math.floor(index / SIDE) / SIDE, photo),
	)
	const sum = points.reduce(
		(before, index) => before + 0.3 * data[index * 4] + 0.59 * data[index * 4 + 1] + 0.11 * data[index * 4 + 2],
		0,
	)
	return sum / Math.max(1, points.length)
}

// → "light_words", "dark_words", or "" while it is not known and where there is no picture: the page's own colours then
export function useWordsOn(photo) {
	const key = `${photo.place} ${photo.area} ${photo.picture}`
	const [words, setWords] = useState({})
	useEffect(() => {
		async function look() {
			try {
				known[key] ??= (await brightnessOf(photo)) > BRIGHT ? "dark_words" : "light_words"
				setWords({ [key]: known[key] })
			} catch (error) {
				console.warn(error)
			}
		}
		if (photo.picture !== "none") {
			look()
		} else {
			// no picture
		}
	}, [key])
	return words[key] ?? known[key] ?? ""
}
