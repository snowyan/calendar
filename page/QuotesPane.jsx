// page/QuotesPane.jsx: the quotes on the cover and the months: the letters they are drawn in, one for all, and each page's words, typed in
// place. A page without words shows none.
import { useEffect, useState } from "react"
import { FONTS } from "../format/parts.js"
import { COVER, monthsOf, pageName } from "../format/monthPictures.js"
import { QUOTE_FONTS, QUOTE_SIZES, QUOTE_WEIGHTS, quoteFamily, quoteLook, withoutQuoteLook, withQuote, withQuoteLook, withQuotes } from "../format/quotes.js"
import { QUOTES, YEAR } from "./bundled.js"
import { EditedText } from "./EditedText.jsx"
import { Icon } from "./Icon.jsx"
import { asksForFonts, canListFonts, isThere, knownFonts, systemFonts } from "./systemFonts.js"
import "./QuotesPane.css"

function labelOf(word) {
	return `${word[0].toUpperCase()}${word.slice(1)}`
}

// one of a few, a button each
function Choice({ label, words, chosen, first, onChoose }) {
	return (
		<div className="quote_choice" role="group" aria-label={label}>
			<span>{label}</span>
			<div className="group">
				{words.map((word) => (
					<button
						key={word}
						className="button"
						aria-pressed={chosen === word}
						title={word === first ? "The default" : undefined}
						onClick={() => onChoose(word)}
					>
						{labelOf(word)}
					</button>
				))}
			</div>
		</div>
	)
}

// any font of this computer. A browser that has to ask first shows a button in its place
function SystemFont({ font, fonts, onAsk, onFont }) {
	const isOwn = QUOTE_FONTS.includes(font)
	const isMissing = !isOwn && !fonts.includes(font)
	return fonts.length > 0 ? (
		<select
			className={`button quote_select ${isOwn ? "" : "chosen"}`}
			aria-label="System Font"
			title="Any font of this computer"
			style={isOwn ? undefined : { fontFamily: quoteFamily(font) }}
			value={isOwn ? "" : font}
			onChange={(event) => onFont(event.target.value)}
		>
			<option value="" disabled>
				System Font…
			</option>
			{isMissing ? <option value={font}>{isThere(font) ? font : `${font} (not on this computer)`}</option> : null}
			{fonts.map((name) => (
				<option key={name} value={name}>
					{name}
				</option>
			))}
		</select>
	) : (
		<button
			className="button"
			aria-pressed={!isOwn}
			disabled={!canListFonts}
			title={canListFonts ? "Any font of this computer" : "This browser does not tell which fonts the computer has"}
			onClick={onAsk}
		>
			<span className="cut_short">{isOwn ? "System Font…" : font}</span>
		</button>
	)
}

export function QuotesPane({ calendar, change }) {
	const { parts, quotes, year } = calendar
	const { font, weight, size } = quoteLook(parts, COVER)
	const [fonts, setFonts] = useState(knownFonts)
	const ownQuotes = QUOTES.map((row) => ({ ...row, page: row.page.replace(YEAR, year) }))

	async function askForFonts() {
		try {
			setFonts(await systemFonts())
		} catch (error) {
			// not allowed
			console.warn(error)
		}
	}

	useEffect(() => {
		if (asksForFonts) {
			// at a press
		} else {
			askForFonts()
		}
	}, [])

	function setLook(changes) {
		change((text) => withQuoteLook(text, parts, changes))
	}

	return (
		<>
			<div className="group quote_fonts">
				{QUOTE_FONTS.map((name) => (
					<button
						key={name}
						className="button quote_font"
						aria-pressed={font === name}
						style={{ fontFamily: FONTS[name] }}
						title={name === QUOTE_FONTS[0] ? "The default" : undefined}
						onClick={() => setLook({ font: name })}
					>
						{labelOf(name)}
					</button>
				))}
				<SystemFont font={font} fonts={fonts} onAsk={askForFonts} onFont={(name) => setLook({ font: name })} />
			</div>
			<Choice label="Weight" words={QUOTE_WEIGHTS} chosen={weight} first="normal" onChoose={(next) => setLook({ weight: next })} />
			<Choice label="Size" words={Object.keys(QUOTE_SIZES)} chosen={size} first="medium" onChoose={(next) => setLook({ size: next })} />
			<div className="group">
				<button className="button" title="Every page with the app's own quote" onClick={() => change((text) => withQuotes(text, ownQuotes))}>
					<Icon name="rotate-ccw" /> All Default
				</button>
				<button className="button" title="The font, weight, size and place they had at first" onClick={() => change((text) => withoutQuoteLook(text, parts))}>
					<Icon name="undo-2" /> Default Look
				</button>
				<button className="button" aria-pressed={quotes.length === 0} onClick={() => change((text) => withQuotes(text, []))}>
					<Icon name="ban" /> None
				</button>
			</div>
			<div className="quote_rows">
				{[COVER, ...monthsOf(year)].map((page) => {
					const { words, author } = quotes.find((quote) => quote.page === page) ?? { words: "", author: "" }
					return (
						<div className="quote_row" key={page} role="group" aria-label={pageName(page)}>
							<b>{pageName(page)}</b>
							<EditedText value={words} label="Quote" isLong onText={(quote) => change((text) => withQuote(text, page, { quote }))} />
							<EditedText value={author} label="Author" onText={(next) => change((text) => withQuote(text, page, { author: next }))} />
						</div>
					)
				})}
			</div>
		</>
	)
}
