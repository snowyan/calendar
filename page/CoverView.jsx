// page/CoverView.jsx: the calendar's cover, the page before January: its picture, the year, and the calendar's own title
// when it says more. A click opens January. children: what lies on the picture and over the page
import { photoStyle, titleStyle, titleWithout } from "./look.js"
import "./CoverView.css"

export function CoverView({ calendar, photo, problem, toolbar, onOpen, children }) {
	const { year } = calendar
	const own = titleWithout(calendar, year)
	return (
		<main
			className={`stage cover ${photo.values.picture === "none" ? "plain_cover" : ""}`}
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
