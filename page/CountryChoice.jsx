// page/CountryChoice.jsx: the bundled countries with their flags, the computer's own first; any number of them chosen.
import { BUNDLED } from "./bundled.js"
import { Flag } from "./Flag.jsx"
import { Icon } from "./Icon.jsx"

export function CountryChoice({ region, chosen, onChosen }) {
	const sorted = BUNDLED.toSorted((one, other) => (other.region === region) - (one.region === region))
	function toggle(name) {
		onChosen(chosen.includes(name) ? chosen.filter((each) => each !== name) : [...chosen, name])
	}
	return (
		<div className="countries" role="group" aria-label="Countries, One or More">
			{sorted.map(({ name }) => (
				<button
					key={name}
					className="button country"
					role="checkbox"
					aria-checked={chosen.includes(name)}
					onClick={() => toggle(name)}
				>
					<Flag name={name} />
					<span>{name}</span>
					{chosen.includes(name) ? <Icon name="check" /> : null}
				</button>
			))}
		</div>
	)
}
