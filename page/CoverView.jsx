// page/CoverView.jsx: the calendar's cover, the page before January: its picture, the year, and the calendar's own title
// when it says more. A click opens January.
import { titleStyle, titleWithout, photoFor, photoStyle } from "./look.js"
import { COVER } from "../format/monthPictures.js"
import "./CoverView.css"

export function CoverView({ calendar, problem, toolbar, onOpen, children }) {
	const { year } = calendar
	const own = titleWithout(calendar, year)
	const photo = photoFor(calendar, COVER)
	return (
		<main
			className={`stage cover ${photo.picture === "none" ? "plain_cover" : ""}`}
			style={photoStyle(photo)}
		>
			<header className="bar">
				<span />
				{toolbar}
			</header>
			{problem !== "" ? (
				<p className="problem" role="alert">
					{problem}
				</p>
			) : null}
			<button className="cover_title" title="Open January" onClick={onOpen}>
				<h1 style={titleStyle(calendar)}>{year}</h1>
				{own !== "" ? <span>{own}</span> : null}
			</button>
			{children}
		</main>
	)
}
