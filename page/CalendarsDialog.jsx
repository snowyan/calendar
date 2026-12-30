// page/CalendarsDialog.jsx: the calendars in the folder, a new one, and one from a link, a zip or an AI assistant: a pane of
// the settings, and the box the app opens with while there is no calendar, where the countries are chosen too.
import { useEffect, useRef, useState } from "react"
import { calendarName, composeCalendar } from "../format/composeCalendar.js"
import { withStickersOf } from "../format/keepStickers.js"
import skill from "../skill/SKILL.md?raw"
import { BUNDLED, QUOTES, YEAR } from "./bundled.js"
import { CountryChoice } from "./CountryChoice.jsx"
import { Dialog } from "./Dialog.jsx"
import { fetchCalendar, nameOfText } from "./fetchCalendar.js"
import { Icon } from "./Icon.jsx"
import { importZip } from "./importZip.js"
import { native } from "./native.js"

const SKILL_FOLDER = `${REPOSITORY}/releases/latest/download/calendar-skill.zip`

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

function regionCountry(region) {
	return BUNDLED.filter((country) => country.region === region).map((country) => country.name)
}

// names: the countries it begins with
function newCalendar(names) {
	const countries = names.map((name) => BUNDLED.find((country) => country.name === name))
	return { name: calendarName(countries, YEAR), text: composeCalendar({ year: YEAR, countries, quotes: QUOTES }) }
}

function FirstCalendar({ facts, onTexts }) {
	const [chosen, setChosen] = useState(regionCountry(facts.region))
	return (
		<section>
			<h3>New Calendar {YEAR}: Select One or More Countries</h3>
			<CountryChoice region={facts.region} chosen={chosen} onChosen={setChosen} />
			<div className="actions">
				<button className="button main call" onClick={() => onTexts([newCalendar(chosen)])}>
					<Icon name="calendar-plus" /> Create
				</button>
			</div>
		</section>
	)
}

function FromElsewhere({ folder, onImported }) {
	const [given, setGiven] = useState("")
	const [problem, setProblem] = useState("")
	const [isCopied, setIsCopied] = useState(false)
	const $zip = useRef(null)
	async function onZip(event) {
		try {
			const [file] = event.target.files
			await onImported(await importZip(await file.arrayBuffer(), folder))
		} catch (error) {
			console.warn(error)
			setProblem(error.message)
		}
		event.target.value = ""
	}
	async function add() {
		try {
			const text = await fetchCalendar(given)
			await onImported([{ name: nameOfText(text), text }])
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
			<h3>Import from a Link, a Zip or AI</h3>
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
					<Icon name={isCopied ? "check" : "copy"} /> {isCopied ? "Copied" : "Copy Skill"}
				</button>
				<button
					className="button"
					onClick={() => native.openInSystem(SKILL_FOLDER)}
					title="The same instructions as a folder, with every country's calendar and the pictures, for an assistant that takes a skill as a zip"
				>
					<Icon name="download" /> Download Skill
				</button>
				<button
					className="button"
					onClick={() => $zip.current.click()}
					title="A zip with a .calendar.md file and the folder pictures beside it"
				>
					<Icon name="file-archive" /> Import Zip…
				</button>
				<input ref={$zip} type="file" accept=".zip,application/zip" hidden onChange={onZip} />
				<button className="button" disabled={given.trim() === ""} onClick={add}>
					<Icon name="import" /> Import
				</button>
			</div>
		</section>
	)
}

// file: the open calendar, none in the first box
export function CalendarsPane({ facts, path, file, onPath, onClose }) {
	const [paths, setPaths] = useState([])
	const [problem, setProblem] = useState("")
	useEffect(() => {
		native.listCalendars().then(setPaths)
	}, [])

	function open(next) {
		onPath(next)
		onClose?.()
	}

	// each into a file of its own; the first is opened
	async function onTexts(calendars) {
		const taken = [...paths]
		let failed = ""
		for (const { name, text } of calendars) {
			const next = freePath(facts.folder, name, taken)
			failed = (await native.writeFile(next, text)) !== "" ? failed : next
			taken.push(next)
		}
		if (failed === "") {
			open(taken[paths.length])
		} else {
			setProblem(`${failed} could not be written.`)
		}
	}

	// the first, which is opened, takes the open calendar's stickers along
	function onImported([first, ...others]) {
		const text = file ? withStickersOf(first.text, file.calendar) : first.text
		return onTexts([{ ...first, text }, ...others])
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
		<>
			{problem !== "" ? <p className="problem">{problem}</p> : null}
			{paths.length > 0 ? (
				<section>
					<h3>My Calendars</h3>
					<div className="group">
						{paths.map((each) => (
							<div className="file_row" key={each}>
								<button className="button" aria-pressed={each === path} title={each} onClick={() => open(each)}>
									<Icon name="calendar" /> <span>{fileName(each)}</span>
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
					</div>
				</section>
			) : null}
			{path === "" ? <FirstCalendar facts={facts} onTexts={onTexts} /> : null}
			<FromElsewhere folder={freePath(facts.folder, "any", [])} onImported={onImported} />
			<div className="actions">
				{facts.isBrowser ? null : (
					<button className="button" onClick={choose}>
						<Icon name="folder-open" /> Open File…
					</button>
				)}
				{path === "" ? null : (
					<button
						className="button"
						onClick={() => onTexts([newCalendar(regionCountry(facts.region))])}
						title="Its countries are chosen under Countries"
					>
						<Icon name="calendar-plus" /> New Calendar
					</button>
				)}
			</div>
		</>
	)
}

// the first thing one sees; there is no bar yet, so on Windows Close stands here
export function WelcomeDialog({ facts, onPath }) {
	return (
		<Dialog
			title="Welcome to Calendar"
			className="welcome"
			onClose={facts.hasOwnFrame ? () => native.closeWindow() : undefined}
			onPressBeside={() => undefined}
		>
			<CalendarsPane facts={facts} path="" onPath={onPath} />
		</Dialog>
	)
}
