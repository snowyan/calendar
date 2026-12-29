// page/Icon.jsx: a line icon by its name; and a sticker's, which may also be a letter or a picture kept in the file.
import { ICONS } from "./icons.js"

export function Icon({ name }) {
	return (
		<svg
			className="icon"
			viewBox="0 0 24 24"
			aria-hidden="true"
			dangerouslySetInnerHTML={{ __html: ICONS[name] ?? ICONS.tag }}
		/>
	)
}

export function StickerIcon({ icon, pictures }) {
	const isLucide = icon.startsWith("lucide-")
	const isLetter = !isLucide && pictures[icon] === undefined && [...icon].length <= 4 && icon !== ""
	let picture
	if (pictures[icon] !== undefined) {
		picture = <img className="sticker_picture" src={pictures[icon]} alt="" />
	} else if (isLetter) {
		picture = <span>{icon}</span>
	} else {
		picture = <Icon name={isLucide ? icon.slice("lucide-".length) : "tag"} />
	}
	return picture
}
