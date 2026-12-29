// format/tables.js: the tables of a calendar's file, each a "## name" heading with a markdown table under it. A row is one line, so
// a line break inside a cell is written <br>, as everywhere in Markdown.
function cellsOf(line) {
	return line
		.trim()
		.replace(/^\|/, "")
		.replace(/\|$/, "")
		.split("|")
		.map((cell) => cell.trim().replace(/<br\s*\/?>/gi, "\n"))
}

function isRule(cells) {
	return cells.every((cell) => /^:?-+:?$/.test(cell))
}

function rowOf(names, cells) {
	return Object.fromEntries(names.map((name, index) => [name, cells[index] ?? ""]))
}

// { cards: { names: ["day", "title"], rows: [{ day, title }] } }, every cell a text
export function readTables(body) {
	const tables = {}
	let heading = ""
	for (const line of body.split("\n")) {
		const found = /^##\s+(\S.*?)\s*$/.exec(line)
		if (found) {
			heading = found[1]
		} else if (heading !== "" && line.trim().startsWith("|")) {
			const cells = cellsOf(line)
			if (tables[heading] === undefined) {
				tables[heading] = { names: cells, rows: [] }
			} else if (isRule(cells)) {
				// the line under the names
			} else {
				tables[heading].rows.push(rowOf(tables[heading].names, cells))
			}
		} else {
			// words between the tables
		}
	}
	return tables
}

// a Chinese or a Japanese letter takes two columns in a fixed-width font
function widthOf(text) {
	return [...text].reduce((width, letter) => width + (letter.codePointAt(0) > 0x2e7f ? 2 : 1), 0)
}

function writtenLine(cells, widths) {
	return `| ${cells.map((cell, index) => cell + " ".repeat(widths[index] - widthOf(cell))).join(" | ")} |`
}

export function writtenTable(names, rows) {
	const cells = rows.map((row) =>
		names.map((name) =>
			String(row[name] ?? "")
				.replace(/\|/g, "/")
				.trim()
				.replace(/[ \t]*\n/g, "<br>"),
		),
	)
	const widths = names.map((name, index) => Math.max(3, ...[names, ...cells].map((row) => widthOf(row[index]))))
	const rule = `|${widths.map((width) => "-".repeat(width + 2)).join("|")}|`
	return [writtenLine(names, widths), rule, ...cells.map((row) => writtenLine(row, widths))].join("\n")
}

// the text with that table written anew, at its end when it had none; the words between a heading and its table stay
export function withTable(text, options) {
	const { heading, names, rows } = options
	const lines = text.replace(/\n+$/, "").split("\n")
	const start = lines.findIndex((line) => /^##\s+(\S.*?)\s*$/.exec(line)?.[1] === heading)
	const result = []
	if (start >= 0) {
		const after = lines.slice(start + 1).findIndex((line) => /^#{1,2}\s/.test(line))
		const end = after >= 0 ? start + 1 + after : lines.length
		const words = lines
			.slice(start + 1, end)
			.filter((line) => !line.trim().startsWith("|"))
			.join("\n")
			.trim()
		result.push(...lines.slice(0, start + 1), "")
		result.push(...(words !== "" ? [words, ""] : []))
		result.push(writtenTable(names, rows))
		result.push(...(end < lines.length ? ["", ...lines.slice(end)] : []))
	} else {
		result.push(...lines, "", `## ${heading}`, "", writtenTable(names, rows))
	}
	return `${result.join("\n")}\n`
}
