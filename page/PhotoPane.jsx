// page/PhotoPane.jsx: the photo behind each month, and how the calendar lies on them, one for all; each change shows at once and is a line a month in
// the file. Every month stands there with its picture, to change it in place. A photo or a short video of one's own goes into the folder
// "pictures" beside the calendar.
import { useRef, useState } from "react"
import { clearMiddle } from "../format/crop.js"
import { COVER, monthPhoto, monthPictureFile, monthsOf, pageName, pictureValues, VIDEOS } from "../format/monthPictures.js"
import { withPart } from "../format/parts.js"
import { pictureWord, withoutUnusedPictures } from "../format/pictures.js"
import { CropDialog } from "./CropDialog.jsx"
import { lettersOf } from "./letters.js"
import { Icon } from "./Icon.jsx"
import { PopupButton } from "./Popup.jsx"
import { photoFor } from "./look.js"
import { monthPictures } from "./months.js"
import { native } from "./native.js"
import { croppedPicture, openPicture } from "./takePicture.js"
import { pathBeside } from "./useCalendar.js"
import { lastFrame, MOST_VIDEO_BYTES, VIDEO_FILE, videoAddress } from "./video.js"

const PLACES = [
	["top", "Top"],
	["bottom", "Bottom"],
	["left", "Left"],
	["right", "Right"],
]

function Slider({ label, value, least = 0, most, onValue }) {
	return (
		<label className="slider">
			<span>{label}</span>
			<input type="range" min={least} max={most} value={value} onChange={(event) => onValue(Number(event.target.value))} />
			<b>{value} %</b>
		</label>
	)
}

// "pictures/june.webp" → "June"
function labelOf(name) {
	const word = name.replace(/^pictures\/|\.[^.]*$/g, "")
	return `${word[0].toUpperCase()}${word.slice(1)}`
}

// "pictures/our_lake.jpg" → "our_lake"
function photoLabel(name) {
	return name.replace(/^.*\/|\.[^.]*$/g, "")
}

// a path in the folder "pictures" that holds no picture yet, and is not the name of one of the app's own
async function freePicture(path, word, kind) {
	const names = [word, ...Array.from({ length: 100 }, (none, index) => `${word}_${index + 2}`)]
	let free = ""
	for (const name of names.map((each) => `pictures/${each}.${kind}`)) {
		if (free === "" && monthPictures[name] === undefined && (await native.readPicture(pathBeside(path, name))) === "") {
			free = name
		} else {
			// taken, or found already
		}
	}
	return free
}

// the picture of a page and where it lies, as in a new calendar
function defaultValues(page) {
	const { place, area } = monthPhoto(page)
	return { ...pictureValues(monthPictureFile(page)), ...(page === COVER ? {} : { place, area }) }
}

// one of the app's own pictures, the first showing the woman, the cover its middle
function pictureStyle(address, page) {
	const across = page === COVER ? "66%" : "14%"
	return { backgroundImage: address, backgroundPosition: `${across} center` }
}

// one's own photo is seen in its middle where the calendar leaves it clear
function ownStyle(photo) {
	const [across, down] = clearMiddle(photo)
	return { backgroundImage: photo.picture, backgroundPosition: `${across * 100}% ${down * 100}%` }
}

function tileStyle(photo, page) {
	return photo.isOwn && page !== COVER ? ownStyle(photo) : pictureStyle(photo.picture, page)
}

// what a month's picture may be: one's own photo, one of the app's, its default, none. picture: the one chosen now
// own: the photos of one's own the months have, { "pictures/lake.jpg": its style }
function PictureChoice({ year, page, picture, own, onChoose, onPicture }) {
	const pages = [COVER, ...monthsOf(year)]
	const isStill = pages.some((each) => monthPictureFile(each, true) === picture && monthPictureFile(each) !== picture)
	const shown = pages.map((each) => ({ each, file: monthPictureFile(each, isStill) }))
	const chosen = shown.find(({ file }) => file === picture)
	const hasVideo = chosen !== undefined && monthPictureFile(chosen.each) !== monthPictureFile(chosen.each, true)
	return (
		<div className="picture_choice">
			<div className="month_pictures">
				{shown.map(({ each, file }) => (
					<button
						key={each}
						aria-label={labelOf(file)}
						aria-pressed={picture === file}
						className="month_picture"
						style={pictureStyle(`url("${monthPictures[file]}")`, each)}
						title={labelOf(file)}
						onClick={() => onPicture(file)}
					/>
				))}
				{Object.entries(own).map(([name, style]) => (
					<button
						key={name}
						aria-label={photoLabel(name)}
						aria-pressed={picture === name}
						className="month_picture"
						style={style}
						title={photoLabel(name)}
						onClick={() => onPicture(name)}
					/>
				))}
			</div>
			<div className="group">
				<button className="button" onClick={onChoose}>
					<Icon name="image-plus" /> Photo or Video…
				</button>
				{VIDEOS.length > 0 ? (
					<button
						className="button"
						aria-pressed={hasVideo && !isStill}
						disabled={!hasVideo}
						title="She walks in when the page opens, then stands still"
						onClick={() => onPicture(monthPictureFile(chosen.each, !isStill))}
					>
						<Icon name="clapperboard" /> Video
					</button>
				) : null}
				<button
					className="button"
					aria-pressed={picture === monthPictureFile(page)}
					onClick={() => onPicture(monthPictureFile(page))}
				>
					<Icon name="rotate-ccw" /> Default
				</button>
				<button className="button" aria-pressed={picture === "none"} onClick={() => onPicture("none")}>
					<Icon name="ban" /> None
				</button>
			</div>
		</div>
	)
}

// day: a day of the month shown, or the cover
export function PhotoPane({ path, calendar, change, day }) {
	const [problem, setProblem] = useState("")
	// the photo just chosen, until its part is: { photo, name }
	const [cropped, setCropped] = useState(undefined)
	const $file = useRef(null)
	// the month the photo being chosen is for
	const wanted = useRef(COVER)
	const everyMonth = monthsOf(calendar.year)
	// how the calendar lies on its pictures is one for the whole year: as in the month shown, or the first with a picture
	const look = [day, ...everyMonth].filter((page) => page !== COVER).map((page) => photoFor(calendar, page))
	const photo = look.find((each) => each.picture !== "none") ?? look[0]

	// each month has a line of its own in the file
	function set(changes, pages) {
		change((text) => {
			const lines = pages.reduce((before, month) => {
				return withPart(before, `photo ${month}`, { ...photoFor(calendar, month).values, ...changes })
			}, text)
			return withoutUnusedPictures(lines)
		})
	}

	const isAllDefault = [COVER, ...everyMonth].every((page) => {
		const { values, place, area } = photoFor(calendar, page)
		const usual = monthPhoto(page)
		return values.picture === usual.picture && (page === COVER || (place === usual.place && area === usual.area))
	})

	// the picture at the left, the calendar at its right; how much of it shows through stays
	function setAllDefault() {
		change((text) => {
			const lines = [COVER, ...everyMonth].reduce((before, page) => {
				return withPart(before, `photo ${page}`, { ...photoFor(calendar, page).values, ...defaultValues(page) })
			}, text)
			return withoutUnusedPictures(lines)
		})
	}

	const own = Object.fromEntries(
		[COVER, ...everyMonth]
			.map((page) => photoFor(calendar, page))
			.filter((each) => each.isOwn && each.values.picture !== "none")
			.map((each) => [each.values.picture, ownStyle(each)]),
	)

	function setEverywhere(changes) {
		set(changes, everyMonth)
	}

	function choosePhoto(page) {
		wanted.current = page
		$file.current.click()
	}

	async function onFile(event) {
		try {
			const [file] = event.target.files
			setProblem("")
			if (VIDEO_FILE.test(file.name)) {
				await keepVideo(file)
			} else {
				setCropped({ photo: await openPicture(file), name: file.name })
			}
		} catch (error) {
			console.warn(error)
			setProblem("This file could not be opened.")
		}
		event.target.value = ""
	}

	async function keep(name, kind, letters) {
		const picture = await freePicture(path, pictureWord(name), kind)
		if (await native.writePicture(pathBeside(path, picture), letters)) {
			set(pictureValues(picture), [wanted.current])
		} else {
			setProblem("This file could not be saved in the folder pictures.")
		}
	}

	async function onCrop(crop) {
		const { photo: whole, name } = cropped
		setCropped(undefined)
		await keep(name, "jpg", croppedPicture(whole, crop))
	}

	// whole as it is, once this web view has drawn its last frame
	async function keepVideo(file) {
		if (file.size <= MOST_VIDEO_BYTES) {
			const bytes = new Uint8Array(await file.arrayBuffer())
			const address = videoAddress(bytes, file.name)
			await lastFrame(address)
			URL.revokeObjectURL(address)
			await keep(file.name, file.name.split(".").pop().toLowerCase(), lettersOf(bytes))
		} else {
			setProblem("This video is larger than 30 MB. A few seconds are enough: it plays once.")
		}
	}

	function pictureChoice(page, close) {
		return (
			<PictureChoice
				year={calendar.year}
				page={page}
				picture={photoFor(calendar, page).values.picture}
				own={own}
				onChoose={() => {
					choosePhoto(page)
					close()
				}}
				onPicture={(picture) => {
					set(pictureValues(picture), [page])
					close()
				}}
			/>
		)
	}

	return (
		<>
			<input ref={$file} type="file" accept="image/*,.mp4,.mov,.webm" hidden onChange={onFile} />
			<div className="month_tiles">
				{[COVER, ...monthsOf(calendar.year)].map((page) => (
					<PopupButton
						key={page}
						className={`month_tile ${page === day.slice(0, 7) ? "shown" : ""}`}
						label={`Change ${pageName(page)}'s Photo`}
						box={(close) => pictureChoice(page, close)}
					>
						<span className="month_picture" style={tileStyle(photoFor(calendar, page), page)}>
							<Icon name="image-plus" />
						</span>
						{pageName(page)}
					</PopupButton>
				))}
				<button
					className="month_tile"
					title="Every month and the cover with the app's own picture, the calendar at its right"
					aria-pressed={isAllDefault}
					onClick={setAllDefault}
				>
					<span className="month_picture all_default">
						<Icon name="rotate-ccw" />
					</span>
					All Default
				</button>
			</div>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			<div className="group">
				{PLACES.map(([place, label]) => (
					<button key={place} className="button" aria-pressed={photo.place === place} onClick={() => setEverywhere({ place })}>
						<Icon name={`panel-${place}`} /> {label}
					</button>
				))}
			</div>
			<Slider
				label="Calendar Area"
				value={100 - photo.area}
				least={20}
				most={100}
				onValue={(share) => setEverywhere({ area: 100 - share })}
			/>
			<Slider
				label="Calendar Transparency"
				value={photo.transparency}
				most={100}
				onValue={(transparency) => setEverywhere({ transparency })}
			/>
			<Slider
				label="Button Transparency"
				value={photo.buttons}
				most={100}
				onValue={(buttons) => set({ buttons }, [COVER, ...everyMonth])}
			/>
			{cropped ? (
				<CropDialog
					photo={cropped.photo}
					look={wanted.current === COVER ? { place: "left", area: 0 } : photo}
					onCrop={onCrop}
					onClose={() => setCropped(undefined)}
				/>
			) : null}
		</>
	)
}
