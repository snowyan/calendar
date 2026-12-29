// page/readZip.js: the files in a zip, as { path, bytes: () => a promise of them }: its list stands at its end, each file
// packed by itself.
const END = 0x06054b50
const ENTRY = 0x02014b50
const END_SIZE = 22
const STORED = 0
const PACKED = 8
// no calendar with its pictures is larger: a zip that says so is not opened
const MOST_BYTES = 200 * 1024 * 1024

async function unpacked(packed) {
	const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))
	return new Uint8Array(await new Response(stream).arrayBuffer())
}

function endOf(view) {
	let at = view.byteLength - END_SIZE
	while (at >= 0 && view.getUint32(at, true) !== END) {
		at -= 1
	}
	if (at >= 0) {
		return at
	} else {
		throw new Error("This is not a zip file.")
	}
}

// a file's own head, before its bytes, has a length of its own
function bytesOf(data, view, entry) {
	const start = entry.start + 30 + view.getUint16(entry.start + 26, true) + view.getUint16(entry.start + 28, true)
	const packed = data.subarray(start, start + entry.packedSize)
	if (entry.method === STORED) {
		return packed
	} else if (entry.method === PACKED) {
		return unpacked(packed)
	} else {
		throw new Error(`${entry.path} is packed in a way this app does not read.`)
	}
}

export function readZip(buffer) {
	const data = new Uint8Array(buffer)
	const view = new DataView(buffer)
	const end = endOf(view)
	const entries = []
	let at = view.getUint32(end + 16, true)
	for (let count = view.getUint16(end + 10, true); count > 0; count -= 1) {
		if (view.getUint32(at, true) === ENTRY) {
			const nameSize = view.getUint16(at + 28, true)
			entries.push({
				path: new TextDecoder().decode(data.subarray(at + 46, at + 46 + nameSize)).replaceAll("\\", "/"),
				method: view.getUint16(at + 10, true),
				packedSize: view.getUint32(at + 20, true),
				size: view.getUint32(at + 24, true),
				start: view.getUint32(at + 42, true),
			})
			at += 46 + nameSize + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
		} else {
			throw new Error("This zip file is damaged.")
		}
	}
	if (entries.reduce((sum, entry) => sum + entry.size, 0) <= MOST_BYTES) {
		return entries.map((entry) => ({ path: entry.path, bytes: async () => bytesOf(data, view, entry) }))
	} else {
		throw new Error("This zip file is too large.")
	}
}
