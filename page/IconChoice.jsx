// page/IconChoice.jsx: the icons a sticker may have, one of them chosen.
import { Icon } from "./Icon.jsx"
import { STICKER_ICONS } from "./icons.js"
import "./IconChoice.css"

// value: "cake"
export function IconChoice({ value, onIcon }) {
	return (
		<div className="icon_choice" role="group" aria-label="Icon">
			{STICKER_ICONS.map((name) => (
				<button
					key={name}
					className="plain"
					aria-label={name}
					aria-pressed={name === value}
					title={name}
					onClick={() => onIcon(name)}
				>
					<Icon name={name} />
				</button>
			))}
		</div>
	)
}
