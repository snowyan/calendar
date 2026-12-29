// page/Toolbar.jsx: the bar: back, today, on; the three views; the analysis and the settings; and on Windows, which has no title bar here, Close.
// canMove: { back, today, on }, whether there is a page there
// words: the ink its words take where it stands on the picture itself (wordsOn.js)
import { Icon } from "./Icon.jsx"
import "./Toolbar.css"

const VIEWS = [
	["month", "Month"],
	["week", "Week"],
	["year", "Year"],
]
export function Toolbar({ view, words, onView, onMove, canMove, onCounts, onSettings, onClose }) {
	return (
		<nav className={`toolbar ${words}`}>
			<div className="group">
				<button
					className="button"
					title="Previous (Page Up)"
					aria-label="Previous"
					disabled={!canMove.back}
					onClick={() => onMove(-1)}
				>
					<Icon name="chevron-left" />
				</button>
				<button className="button" disabled={!canMove.today} onClick={() => onMove(0)}>
					Today
				</button>
				<button
					className="button"
					title="Next (Page Down)"
					aria-label="Next"
					disabled={!canMove.on}
					onClick={() => onMove(1)}
				>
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
				<button className="button" title="Analysis" aria-label="Analysis" onClick={onCounts}>
					<Icon name="chart-column" />
				</button>
				<button className="button" title="Settings" aria-label="Settings" onClick={onSettings}>
					<Icon name="settings" />
				</button>
				{onClose ? (
					<button className="button" title="Close" aria-label="Close" onClick={() => onClose()}>
						<Icon name="x" />
					</button>
				) : null}
			</div>
		</nav>
	)
}
