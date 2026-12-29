// page/CoverView.jsx: the calendar's cover, the page before January: its picture, the year, and the calendar's own title
// when it says more. A click opens January.
import { titleStyle, photoFor, photoStyle } from "./look.js"
import { COVER } from "../format/monthPictures.js"
import "./CoverView.css"

export function CoverView({ calendar, problem, titleHeight, toolbar, onOpen, children }) {
	const { year, title } = calendar
	const own = title.replace(year, "").trim()
	const photo = photoFor(calendar, COVER)
	return (
		<main
			className={`stage cover ${photo.picture === "none" ? "plain_cover" : ""}`}
			style={{ ...photoStyle(photo), "--title": `${titleHeight}px` }}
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
