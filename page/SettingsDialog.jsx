// page/SettingsDialog.jsx: everything that is set, in one box, its parts named down its side: the pictures, the colours, the holidays,
// the widget, the calendars; and the file's own text, in a larger box of its own.
import { useState } from "react"
import { CalendarsPane } from "./CalendarsDialog.jsx"
import { ColoursPane } from "./ColoursPane.jsx"
import { CountriesPane } from "./CountriesPane.jsx"
import { Dialog } from "./Dialog.jsx"
import { PhotoPane } from "./PhotoPane.jsx"
import { Icon } from "./Icon.jsx"
import { TextDialog } from "./TextDialog.jsx"
import { WidgetPane } from "./WidgetPane.jsx"

const PANES = {
	Background: { icon: "image", Pane: PhotoPane },
	Colours: { icon: "palette", Pane: ColoursPane },
	Holidays: { icon: "flag", Pane: CountriesPane },
	Widget: { icon: "layout-grid", Pane: WidgetPane },
	Calendars: { icon: "calendar-days", Pane: CalendarsPane },
}

export function SettingsDialog(props) {
	const { facts, file, onClose } = props
	const [shown, setShown] = useState("Background")
	const [isText, setIsText] = useState(false)
	const names = Object.keys(PANES).filter((name) => !(facts.isBrowser && name === "Widget"))
	const { Pane } = PANES[shown]
	return (
		<>
			<Dialog title="Settings" className="settings" onClose={onClose}>
				<div className="settings_names" role="tablist" aria-orientation="vertical">
					{names.map((name) => (
						<button
							key={name}
							className="button"
							role="tab"
							aria-selected={name === shown}
							onClick={() => setShown(name)}
						>
							<Icon name={PANES[name].icon} /> {name}
						</button>
					))}
					<button className="button" onClick={() => setIsText(true)}>
						<Icon name="file-text" /> Text…
					</button>
				</div>
				<div className="settings_pane">
					<Pane {...props} />
				</div>
			</Dialog>
			{isText ? <TextDialog file={file} onClose={() => setIsText(false)} /> : null}
		</>
	)
}
