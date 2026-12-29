// page/Toolbar.jsx: the bar: back, today, on; the four views; the photo, the countries, the widget, the calendars.
import { Icon } from "./Icon.jsx"
import "./Toolbar.css"

const VIEWS = [
	["month", "Month"],
	["week", "Week"],
	["year", "Year"],
	["text", "Text"],
]
const DIALOGS = [
	{ name: "photo", icon: "image", title: "Background" },
	{ name: "countries", icon: "globe", title: "Holidays by Country" },
	{ name: "widget", icon: "picture-in-picture-2", title: "Widget" },
	{ name: "calendars", icon: "folder-open", title: "Calendars" },
]

export function Toolbar({ view, onView, onMove, onDialog, isBrowser, children }) {
	const dialogs = DIALOGS.filter((dialog) => !(isBrowser && dialog.name === "widget"))
	return (
		<nav className="toolbar">
			{children}
			<div className="group">
				<button className="button" title="Previous (Page Up)" aria-label="Previous" onClick={() => onMove(-1)}>
					<Icon name="chevron-left" />
				</button>
				<button className="button" onClick={() => onMove(0)}>
					Today
				</button>
				<button className="button" title="Next (Page Down)" aria-label="Next" onClick={() => onMove(1)}>
					<Icon name="chevron-right" />
				</button>
			</div>
			<div className="group">
				{VIEWS.map(([name, label]) => (
					<button key={name} className="button" aria-pressed={name === view} onClick={() => onView(name)}>
						{label}
					</button>
				))}
			</div>
			<div className="group">
				{dialogs.map(({ name, icon, title }) => (
					<button key={name} className="button" title={title} aria-label={title} onClick={() => onDialog(name)}>
						<Icon name={icon} />
					</button>
				))}
			</div>
		</nav>
	)
}
