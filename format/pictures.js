// format/pictures.js: the pictures kept in a calendar's file, a line each under "## pictures":
//
//   [lake]: data:image/jpeg;base64,/9j/4AAQ…
const HEADING = "## pictures"
const PICTURE_LINE = /^\[([^\]\n]+)\]: (data:image\/[^\n]*)$/gm

export function readPictures(text) {
	return Object.fromEntries([...text.matchAll(PICTURE_LINE)].map((found) => [found[1], found[2].trim()]))
}

// a name that stands in a part's line: no comma, bracket or bar in it, and not one the file has already
export function pictureName(fileName, pictures) {
	const word =
		fileName
			.replace(/\.[^.]*$/, "")
			.replace(/[\s,[\]|:"#]+/g, "_")
			.replace(/^_+|_+$/g, "") || "photo"
	const names = [word, ...Array.from({ length: 1000 }, (none, index) => `${word}_${index + 2}`)]
	return names.find((name) => pictures[name] === undefined)
}

export function withPicture(text, name, address) {
	const heading = text.split("\n").includes(HEADING) ? "" : `\n${HEADING}\n`
	return `${text.replace(/\n+$/, "")}\n${heading}\n[${name}]: ${address}\n`
}

// without the pictures nothing in the file names any more
export function withoutUnusedPictures(text) {
	const words = text.replace(PICTURE_LINE, "")
	const kept = text.replace(PICTURE_LINE, (line, name) => (words.includes(name) ? line : "\0")).replace(/\n*\0/g, "")
	return kept.replace(/\n+## pictures\s*$/, "\n")
}

// for the text's editor: each picture's hundreds of thousands of letters as a few words, and back again
export function foldPictures(text) {
	return text.replace(PICTURE_LINE, (line, name, address) => {
		return `[${name}]: (a picture of ${Math.ceil((address.length * 0.75) / 1024)} KB, kept as it is)`
	})
}

export function unfoldPictures(folded, pictures) {
	return folded.replace(/^\[([^\]\n]+)\]: \(a picture of [^\n]*$/gm, (line, name) => {
		return pictures[name] ? `[${name}]: ${pictures[name]}` : line
	})
}
