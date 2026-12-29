// page/CountriesPane.jsx: whose holidays stand in the calendar.
import { withCountries } from "../format/composeCalendar.js"
import { BUNDLED, YEAR } from "./bundled.js"
import { CountryChoice } from "./CountryChoice.jsx"

export function CountriesPane({ calendar, change, facts }) {
	const { countries, year } = calendar
	const names = countries.map((country) => country.name)
	const colours = Object.fromEntries(countries.map((country) => [country.name, country.written]))
	const isKnown = year === YEAR

	function write(chosen) {
		// a country the person wrote into the file stays, though it is not one of ours
		const kept = chosen.map((name) => BUNDLED.find((each) => each.name === name) ?? { name, holidays: [] })
		change((text) => withCountries(text, { year, countries: kept, colours }))
	}

	return (
		<>
			{isKnown ? null : <p className="quiet">Holidays for {year} are not included. Add them under Text.</p>}
			<h3>Select One or More Countries</h3>
			<CountryChoice region={facts.region} chosen={names} onChosen={(chosen) => write(chosen)} />
		</>
	)
}
