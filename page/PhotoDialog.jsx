// page/PhotoDialog.jsx: the photo behind the calendar, for every month or for one; each change shows at once.
import { useRef, useState } from "react"
import { monthName } from "../format/days.js"
import { readPart, withPart } from "../format/parts.js"
import { pictureName, readPictures, withoutUnusedPictures, withPicture } from "../format/pictures.js"
import { Dialog } from "./Dialog.jsx"
import { photoFor } from "./look.js"
import { takePicture } from "./takePicture.js"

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

export function PhotoDialog({ calendar, change, day, onClose }) {
	const month = day.slice(0, 7)
	const [isOneMonth, setIsOneMonth] = useState(calendar.parts[`photo ${month}`] !== undefined)
	const [problem, setProblem] = useState("")
	const $file = useRef(null)
	const photo = photoFor(calendar, day)
	const key = isOneMonth ? `photo ${month}` : "photo"
	const own = readPart(calendar.parts[key])

	function set(changes) {
		change((text) => withPart(text, key, { ...own, ...changes }))
	}

	async function onFile(event) {
		try {
			const [file] = event.target.files
			const address = await takePicture(file)
			setProblem("")
			change((text) => {
				const name = pictureName(file.name, readPictures(text))
				const look = own.picture || isOneMonth ? {} : { place: photo.place, area: 35 }
				return withoutUnusedPictures(
					withPart(withPicture(text, name, address), key, { ...look, ...own, picture: name }),
				)
			})
		} catch (error) {
			console.warn(error)
			setProblem("This picture could not be opened.")
		}
		event.target.value = ""
	}

	function remove() {
		change((text) => withoutUnusedPictures(withPart(text, key, isOneMonth ? {} : { ...own, picture: "" })))
	}

	return (
		<Dialog title="Background" onClose={onClose}>
			<div className="group">
				<button className="button" aria-pressed={!isOneMonth} onClick={() => setIsOneMonth(false)}>
					Every Month
				</button>
				<button className="button" aria-pressed={isOneMonth} onClick={() => setIsOneMonth(true)}>
					Only {monthName(day)}
				</button>
			</div>
			<div className="group">
				<button className="button" onClick={() => $file.current.click()}>
					Choose Photo…
				</button>
				{own.picture ? (
					<button className="button" onClick={remove}>
						Remove Photo
					</button>
				) : null}
				<input ref={$file} type="file" accept="image/*" hidden onChange={onFile} />
			</div>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			<div className="group">
				{PLACES.map(([place, label]) => (
					<button key={place} className="button" aria-pressed={photo.place === place} onClick={() => set({ place })}>
						{label}
					</button>
				))}
			</div>
			<Slider label="Photo Area" value={photo.area} most={80} onValue={(area) => set({ area })} />
			<Slider
				label="Transparency"
				value={photo.transparency}
				most={100}
				onValue={(transparency) => set({ transparency })}
			/>
		</Dialog>
	)
}
