// page/CountriesDialog.jsx: whose holidays stand in the calendar, and in which colour.
import { withCountries } from "../format/composeCalendar.js"
import { BUNDLED } from "./bundled.js"
import { CountryChoice } from "./CountryChoice.jsx"
import { Dialog } from "./Dialog.jsx"
import { Flag } from "./Flag.jsx"

export function CountriesDialog({ calendar, change, facts, onClose }) {
	const { countries, year } = calendar
	const names = countries.map((country) => country.name)
	const colours = Object.fromEntries(countries.map((country) => [country.name, country.written]))
	const isKnown = BUNDLED[0].holidays[year] !== undefined

	function write(chosen, nextColours) {
		// a country the person wrote into the file stays, though it is not one of ours
		const kept = chosen.map((name) => BUNDLED.find((each) => each.name === name) ?? { name, holidays: {} })
		change((text) => withCountries(text, { year, countries: kept, colours: nextColours }))
	}

	return (
		<Dialog title="Holidays by Country" onClose={onClose}>
			{countries.map((country) => (
				<label key={country.name} className="colour_row">
					<input
						type="color"
						value={country.colour}
						onChange={(event) => write(names, { ...colours, [country.name]: event.target.value })}
					/>
					<Flag name={country.name} />
					{country.name}
				</label>
			))}
			{isKnown ? null : <p className="quiet">Holidays for {year} are not included. Add them in the Text view.</p>}
			<CountryChoice region={facts.region} chosen={names} onChosen={(chosen) => write(chosen, colours)} />
		</Dialog>
	)
}
