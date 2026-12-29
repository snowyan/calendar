// page/Palette.jsx: the colours to pick from, pale, strong and deep, any other one beside them, and back to the default.
import { PALETTE } from "../format/colours.js"
import { Icon } from "./Icon.jsx"
import "./Palette.css"

// value: "#f7e3a1", the one it has; onDefault: undefined where there is no going back
export function Palette({ value, onColour, onDefault }) {
	return (
		<div className="palette" role="group" aria-label="Colours">
			<div className="swatches">
				{PALETTE.map((colour) => (
					<button
						key={colour}
						className="swatch"
						aria-label={colour}
						aria-pressed={colour === value}
						style={{ backgroundColor: colour }}
						title={colour}
						onClick={() => onColour(colour)}
					/>
				))}
			</div>
			<div className="group">
				<label className="button custom">
					<Icon name="pipette" /> Custom…
					<input type="color" value={value} aria-label="Custom" onChange={(event) => onColour(event.target.value)} />
				</label>
				{onDefault ? (
					<button className="button" onClick={onDefault}>
						<Icon name="rotate-ccw" /> Default
					</button>
				) : null}
			</div>
		</div>
	)
}
