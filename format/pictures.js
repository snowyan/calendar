// format/pictures.js: the pictures a calendar shows are files in the folder "pictures" beside it. A file may also hold them
// itself, a line each under "## pictures", as ObjectExplorer writes them:
//
//   [lake]: data:image/jpeg;base64,/9j/4AAQ…
const PICTURE_LINE = /^\[([^\]\n]+)\]: (data:image\/[^\n]*)$/gm

export function readPictures(text) {
	return Object.fromEntries([...text.matchAll(PICTURE_LINE)].map((found) => [found[1], found[2].trim()]))
}

// "My lake (2).HEIC" → "My_lake_(2)": no comma, bracket or bar, which a part's line gives a meaning
export function pictureWord(fileName) {
	const word = fileName.replace(/\.[^.]*$/, "").replace(/[\s,[\]|:"#\\/]+/g, "_")
	return word.replace(/^_+|_+$/g, "") || "photo"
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
