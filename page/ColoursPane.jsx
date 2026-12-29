// page/ColoursPane.jsx: every colour of the calendar: the days', the month's name, each kind of sticker, and with several countries each
// one's holidays. A colour opens the palette in place; a sticker's icon and its name are changed here too, and a new one is made.
import { useState } from "react"
import { INK, paperOf } from "../format/colours.js"
import { withCountryColour } from "../format/composeCalendar.js"
import { readPart, withPart } from "../format/parts.js"
import { withStickerChanged, withStickerRenamed } from "../format/stickers.js"
import { Flag } from "./Flag.jsx"
import { Icon, StickerIcon } from "./Icon.jsx"
import { IconChoice } from "./IconChoice.jsx"
import { KindDialog } from "./KindDialog.jsx"
import { chosenColour, chosenToday } from "./look.js"
import { Palette } from "./Palette.jsx"
import { PopupButton } from "./Popup.jsx"

const TODAY = "#a34a68"

function ColourRow({ label, icon, value, onColour, onDefault }) {
	return (
		<PopupButton
			className="colour_row"
			label={`Colour of ${label}`}
			box={() => <Palette value={value} onColour={onColour} onDefault={onDefault} />}
		>
			<i style={{ backgroundColor: value }} />
			{icon}
			{label}
		</PopupButton>
	)
}

// pressed, the name is a field: Enter or leaving it writes it, Escape leaves it as it was, as does a name another sticker has
function StickerName({ name, taken, onName }) {
	const [draft, setDraft] = useState(undefined)

	function write() {
		const next = (draft ?? "").trim()
		const isFree = next !== "" && next !== name && !taken.includes(next.toLowerCase())
		setDraft(undefined)
		if (isFree) {
			onName(next)
		} else {
			// the name it had
		}
	}

	function onKeyDown(event) {
		if (event.key === "Enter" && !event.nativeEvent.isComposing) {
			write()
		} else if (event.key === "Escape") {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			setDraft(undefined)
		} else {
			// a letter
		}
	}

	return draft === undefined ? (
		<button className="sticker_name" title="Rename" onClick={() => setDraft(name)}>
			{name}
		</button>
	) : (
		<input
			type="text"
			className="sticker_name"
			autoFocus
			aria-label="Name"
			value={draft}
			onFocus={(event) => event.target.select()}
			onChange={(event) => setDraft(event.target.value)}
			onBlur={write}
			onKeyDown={onKeyDown}
		/>
	)
}

function StickerRow({ calendar, sticker, change }) {
	const { name, icon, colour } = sticker
	const taken = calendar.stickers.map((each) => each.name.toLowerCase()).filter((each) => each !== name.toLowerCase())
	const value = paperOf(colour)
	const write = (changes) => change((text) => withStickerChanged(text, name, changes))
	return (
		<div className="sticker_row">
			<PopupButton
				className="colour_only"
				label={`Colour of ${name}`}
				box={() => <Palette value={value} onColour={(next) => write({ colour: next })} />}
			>
				<i style={{ backgroundColor: value }} />
			</PopupButton>
			<PopupButton
				className="plain"
				label={`Icon of ${name}`}
				box={(close) => (
					<IconChoice
						value={icon.replace("lucide-", "")}
						onIcon={(next) => {
							write({ icon: `lucide-${next}` })
							close()
						}}
					/>
				)}
			>
				<StickerIcon icon={icon} pictures={calendar.pictures} />
			</PopupButton>
			<StickerName
				name={name}
				taken={taken}
				onName={(next) => change((text) => withStickerRenamed(text, name, next))}
			/>
		</div>
	)
}

export function ColoursPane({ calendar, change }) {
	const [isNewKind, setIsNewKind] = useState(false)
	const { countries, parts, stickers } = calendar

	// one part's line in the file; chosen: "" while it has its default
	function partRow({ part, label, chosen, usual, key = "colour" }) {
		const write = (colour) => change((text) => withPart(text, part, { ...readPart(parts[part]), [key]: colour }))
		return (
			<ColourRow
				key={part}
				label={label}
				value={chosen || usual}
				onColour={write}
				onDefault={chosen !== "" ? () => write("") : undefined}
			/>
		)
	}

	const days = [
		{ part: "number", label: "Normal Days", chosen: chosenColour(calendar, "number"), usual: INK },
		{
			part: "number holiday",
			label: "Red Days",
			chosen: chosenColour(calendar, "number holiday"),
			usual: countries[0]?.colour ?? "#c9405b",
		},
		{ part: "number today", label: "Today", chosen: chosenToday(calendar), usual: TODAY, key: "background" },
		{ part: "week", label: "Week Numbers", chosen: chosenColour(calendar, "week"), usual: INK },
		{ part: "title", label: "Month Name", chosen: chosenColour(calendar, "title"), usual: "#ffffff" },
	]
	return (
		<>
			<section>
				<h3>Calendar</h3>
				<div className="colour_rows">{days.map(partRow)}</div>
			</section>
			<section>
				<h3>Stickers</h3>
				<div className="colour_rows">
					{stickers.map((sticker) => (
						<StickerRow key={sticker.name} calendar={calendar} sticker={sticker} change={change} />
					))}
				</div>
				<button className="button" onClick={() => setIsNewKind(true)}>
					<Icon name="plus" /> New Sticker…
				</button>
			</section>
			{countries.length > 1 ? (
				<section>
					<h3>Names of the Holidays</h3>
					<div className="colour_rows">
						{countries.map(({ name, colour }) => (
							<ColourRow
								key={name}
								label={name}
								icon={<Flag name={name} />}
								value={colour}
								onColour={(next) => change((text) => withCountryColour(text, name, next))}
							/>
						))}
					</div>
				</section>
			) : null}
			{isNewKind ? <KindDialog calendar={calendar} change={change} onClose={() => setIsNewKind(false)} /> : null}
		</>
	)
}
