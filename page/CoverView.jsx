// page/CoverView.jsx: the calendar's cover, the page before January: its picture, the year, and the calendar's own title
// when it says more. A click beside what lies on it opens January; a sticker let go on it is the year's.
// stickers: the year's; children: what lies on the picture and over the page
import { photoStyle, titleStyle, titleWithout } from "./look.js"
import "./CoverView.css"

export function CoverView({ calendar, photo, problem, toolbar, stickers, onOpen, children }) {
	const { year } = calendar
	const own = titleWithout(calendar, year)
	return (
		<main
			className={`stage cover drop ${photo.values.picture === "none" ? "plain_cover" : ""}`}
			data-day={year}
			style={photoStyle(photo)}
		>
			<button className="cover_open" title="Open January" aria-label="Open January" onClick={onOpen} />
			<header className="bar">
				<span />
				{toolbar}
			</header>
			{problem !== "" ? (
				<p className="problem" role="alert">
					{problem}
				</p>
			) : null}
			<div className="cover_title">
				{stickers}
				<h1 style={titleStyle(calendar)}>{year}</h1>
				{own !== "" ? <span>{own}</span> : null}
			</div>
			{children}
		</main>
	)
}
