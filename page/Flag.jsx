// page/Flag.jsx: a bundled country's flag, a drawing: Windows has no flags among its letters.
import { BUNDLED } from "./bundled.js"

const FILES = import.meta.glob(
	[
		"../node_modules/country-flag-icons/3x2/{AU,AT,BE,BR,CA,CN,CZ,DK,GB-ENG,FI,FR,DE,IN,IE,IT}.svg",
		"../node_modules/country-flag-icons/3x2/{JP,MX,NL,NO,PL,PT,SG,KR,ES,SE,CH,TR,US}.svg",
	],
	{ query: "?raw", import: "default", eager: true, exhaustive: true },
)

const FLAGS = Object.fromEntries(
	Object.entries(FILES).map(([path, drawing]) => {
		return [path.split("/").pop().replace(".svg", ""), `data:image/svg+xml,${encodeURIComponent(drawing)}`]
	}),
)

// nothing for a country the person wrote into the file and we do not know
export function Flag({ name }) {
	const country = BUNDLED.find((each) => each.name === name)
	return country ? <img className="flag" src={FLAGS[country.flag]} alt="" /> : null
}
