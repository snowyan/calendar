// page/PhotoPane.jsx: the photo behind the calendar, for one month or for every one; each change shows at once and is a
// line a month in the file. A photo of one's own goes into the folder "pictures" beside the calendar.
import { useRef, useState } from "react"
import { COVER, monthPhoto, monthPictureFile, monthsOf, pageName } from "../format/monthPictures.js"
import { withPart } from "../format/parts.js"
import { pictureWord, withoutUnusedPictures } from "../format/pictures.js"
import { Icon } from "./Icon.jsx"
import { photoFor } from "./look.js"
import { monthPictures } from "./months.js"
import { native } from "./native.js"
import { takePicture } from "./takePicture.js"
import { pathBeside } from "./useCalendar.js"

const PLACES = [
	["top", "Top"],
	["bottom", "Bottom"],
	["left", "Left"],
	["right", "Right"],
]

function Slider({ label, value, most, onValue }) {
	return (
		<label className="slider">
			<span>{label}</span>
			<input type="range" min={0} max={most} value={value} onChange={(event) => onValue(Number(event.target.value))} />
			<b>{value} %</b>
		</label>
	)
}

// "pictures/june.webp" → "June"
function labelOf(name) {
	const word = name.replace(/^pictures\/|\.webp$/g, "")
	return `${word[0].toUpperCase()}${word.slice(1)}`
}

// a path in the folder "pictures" that holds no picture yet
async function freePicture(path, word) {
	const names = [word, ...Array.from({ length: 100 }, (none, index) => `${word}_${index + 2}`)]
	let free = ""
	for (const name of names.map((each) => `pictures/${each}.jpg`)) {
		if (free === "" && (await native.readPicture(pathBeside(path, name))) === "") {
			free = name
		} else {
			// taken, or found already
		}
	}
	return free
}

// day: a day of the month shown, or the cover
export function PhotoPane({ path, calendar, change, day }) {
	const [isOneMonth, setIsOneMonth] = useState(true)
	const [problem, setProblem] = useState("")
	const $file = useRef(null)
	const photo = photoFor(calendar, day)
	const months = isOneMonth ? [day.slice(0, 7)] : monthsOf(calendar.year)
	const pictures = months.map((month) => photoFor(calendar, month).values.picture)
	const isDefault = months.every((month, index) => pictures[index] === monthPictureFile(month))

	// each month has a line of its own in the file; change its values, a function from the old ones to the new
	function write(changed) {
		change((text) => {
			const lines = months.reduce((before, month) => {
				return withPart(before, `photo ${month}`, changed(photoFor(calendar, month).values, month))
			}, text)
			return withoutUnusedPictures(lines)
		})
	}

	function set(changes) {
		write((values) => ({ ...values, ...changes }))
	}

	async function onFile(event) {
		try {
			const [file] = event.target.files
			const address = await takePicture(file)
			const picture = await freePicture(path, pictureWord(file.name))
			if (await native.writePicture(pathBeside(path, picture), address.split(",")[1])) {
				setProblem("")
				set({ picture })
			} else {
				setProblem("This picture could not be saved in the folder pictures.")
			}
		} catch (error) {
			console.warn(error)
			setProblem("This picture could not be opened.")
		}
		event.target.value = ""
	}

	return (
		<>
			<div className="group">
				<button className="button" aria-pressed={isOneMonth} onClick={() => setIsOneMonth(true)}>
					<Icon name="calendar" /> Only {pageName(day)}
				</button>
				<button className="button" aria-pressed={!isOneMonth} onClick={() => setIsOneMonth(false)}>
					<Icon name="calendar-range" /> Every Month
				</button>
			</div>
			<div className="group">
				<button className="button" onClick={() => $file.current.click()}>
					<Icon name="image-plus" /> Choose Photo…
				</button>
				<button className="button" aria-pressed={isDefault} onClick={() => write((values, month) => monthPhoto(month))}>
					<Icon name="rotate-ccw" /> Default
				</button>
				<button
					className="button"
					aria-pressed={pictures.every((each) => each === "none")}
					onClick={() => set({ picture: "none" })}
				>
					<Icon name="ban" /> None
				</button>
				<input ref={$file} type="file" accept="image/*" hidden onChange={onFile} />
			</div>
			<div className="month_pictures">
				{[COVER, ...monthsOf(calendar.year)].map(monthPictureFile).map((name) => (
					<button
						key={name}
						aria-label={labelOf(name)}
						aria-pressed={pictures.every((each) => each === name)}
						className="month_picture"
						style={{
							backgroundImage: `url("${monthPictures[name]}")`,
							backgroundPosition: name === monthPictureFile(COVER) ? "66% center" : undefined,
						}}
						title={labelOf(name)}
						onClick={() => set({ picture: name })}
					/>
				))}
			</div>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			{day === COVER && isOneMonth ? null : (
				<>
					<div className="group">
						{PLACES.map(([place, label]) => (
							<button
								key={place}
								className="button"
								aria-pressed={photo.place === place}
								onClick={() => set({ place })}
							>
								<Icon name={`panel-${place}`} /> {label}
							</button>
						))}
					</div>
					<Slider label="Photo Area" value={photo.area} most={80} onValue={(area) => set({ area })} />
					<Slider
						label="Calendar Transparency"
						value={photo.transparency}
						most={100}
						onValue={(transparency) => set({ transparency })}
					/>
				</>
			)}
			<Slider label="Button Transparency" value={photo.buttons} most={100} onValue={(buttons) => set({ buttons })} />
		</>
	)
}
