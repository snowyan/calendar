// page/letters.js: bytes as base64 letters, which the native window takes and gives (native.js), and back.
export function lettersOf(bytes) {
	const pieces = []
	for (let at = 0; at < bytes.length; at += 0x8000) {
		pieces.push(String.fromCharCode(...bytes.subarray(at, at + 0x8000)))
	}
	return btoa(pieces.join(""))
}

export function bytesOf(letters) {
	return Uint8Array.from(atob(letters), (letter) => letter.charCodeAt(0))
}
