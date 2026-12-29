// page/CalendarsDialog.jsx: the calendars in the folder, a new one, and one from a link or from an AI assistant. It
// is also what the app opens with while there is no calendar.
import { useEffect, useState } from "react"
import { calendarName, composeCalendar } from "../format/composeCalendar.js"
import { today } from "../format/days.js"
import skill from "../skill/SKILL.md?raw"
import { BUNDLED, BUNDLED_YEARS } from "./bundled.js"
import { CountryChoice } from "./CountryChoice.jsx"
import { Dialog } from "./Dialog.jsx"
import { fetchCalendar, nameOfText } from "./fetchCalendar.js"
import { Icon } from "./Icon.jsx"
import { native } from "./native.js"

function fileName(path) {
	return path
		.split(/[/\\]/)
		.pop()
		.replace(/\.calendar\.md$/, "")
}

// a path no calendar has yet: "sweden2027", then "sweden2027-2"
function freePath(folder, name, paths) {
	const names = [name, ...Array.from({ length: 100 }, (none, index) => `${name}-${index + 2}`)]
	const separator = folder.includes("\\") ? "\\" : "/"
	return names
		.map((each) => `${folder}${folder === "" ? "" : separator}${each}.calendar.md`)
		.find((path) => !paths.includes(path))
}

// from October on, the calendar one makes is the next year's
function likelyYear() {
	const year = Number(today().slice(0, 4)) + (Number(today().slice(5, 7)) >= 10 ? 1 : 0)
	return BUNDLED_YEARS.includes(String(year)) ? String(year) : BUNDLED_YEARS.at(-1)
}

function NewCalendar({ facts, onText }) {
	const [year, setYear] = useState(likelyYear())
	const own = BUNDLED.filter((country) => country.region === facts.region).map((country) => country.name)
	const [chosen, setChosen] = useState(own)
	function create() {
		const countries = chosen.map((name) => BUNDLED.find((country) => country.name === name))
		onText(calendarName(countries, year), composeCalendar({ year, countries }))
	}
	return (
		<section>
			<h3>New Calendar</h3>
			<div className="group">
				{BUNDLED_YEARS.map((each) => (
					<button key={each} className="button" aria-pressed={each === year} onClick={() => setYear(each)}>
						{each}
					</button>
				))}
			</div>
			<CountryChoice region={facts.region} chosen={chosen} onChosen={setChosen} />
			<div className="actions">
				<button className="button main" onClick={create}>
					Create
				</button>
			</div>
		</section>
	)
}

function FromElsewhere({ onText }) {
	const [given, setGiven] = useState("")
	const [problem, setProblem] = useState("")
	const [isCopied, setIsCopied] = useState(false)
	async function add() {
		try {
			const text = await fetchCalendar(given)
			onText(nameOfText(text), text)
		} catch (error) {
			console.warn(error)
			setProblem(error.message)
		}
	}
	async function copySkill() {
		await native.copyText(skill)
		setIsCopied(true)
	}
	return (
		<section>
			<h3>Import from a Link or AI</h3>
			<textarea
				className="given"
				rows={3}
				value={given}
				placeholder="Paste a link to a .calendar.md file, or the text an AI assistant wrote"
				aria-label="Link or Text"
				onChange={(event) => setGiven(event.target.value)}
			/>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			<div className="actions">
				<button
					className="button"
					onClick={copySkill}
					title="Copies instructions for any AI assistant. Paste them there, describe the calendar you want, and paste the answer here."
				>
					<Icon name={isCopied ? "check" : "copy"} /> {isCopied ? "Copied" : "Copy AI Skill"}
				</button>
				<button className="button" disabled={given.trim() === ""} onClick={add}>
					Import
				</button>
			</div>
		</section>
	)
}

export function CalendarsDialog({ facts, path, onPath, onClose }) {
	const [paths, setPaths] = useState([])
	const [problem, setProblem] = useState("")
	useEffect(() => {
		native.listCalendars().then(setPaths)
	}, [])

	function open(next) {
		onPath(next)
		onClose?.()
	}

	async function onText(name, text) {
		const next = freePath(facts.folder, name, paths)
		if ((await native.writeFile(next, text)) !== "") {
			open(next)
		} else {
			setProblem(`${next} could not be written.`)
		}
	}

	async function choose() {
		const chosen = await native.chooseCalendar()
		if (chosen.endsWith(".calendar.md")) {
			open(chosen)
		} else if (chosen !== "") {
			setProblem("The file name must end in .calendar.md")
		} else {
			// none chosen
		}
	}

	return (
		<Dialog title={path === "" ? "Welcome to Calendar" : "Calendars"} onClose={onClose}>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			{paths.length > 0 ? (
				<section>
					<h3>My Calendars</h3>
					{paths.map((each) => (
						<div className="file_row" key={each}>
							<button className="button" aria-pressed={each === path} title={each} onClick={() => open(each)}>
								{fileName(each)}
							</button>
							{facts.isBrowser ? null : (
								<button
									className="plain"
									title="Show in Folder"
									aria-label="Show in Folder"
									onClick={() => native.openInSystem(each)}
								>
									<Icon name="external-link" />
								</button>
							)}
						</div>
					))}
				</section>
			) : null}
			<NewCalendar facts={facts} onText={onText} />
			<FromElsewhere onText={onText} />
			{facts.isBrowser ? null : (
				<div className="actions">
					<button className="button" onClick={choose}>
						Open File…
					</button>
				</div>
			)}
		</Dialog>
	)
}
