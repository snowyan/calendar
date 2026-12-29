// page/months.js: the picture of each month behind a calendar that has no photo: a woman out for a walk, dressed for the
// season, everything behind her out of focus (scripts/make_months.py). She walks in the picture's left quarter.
const PICTURES = import.meta.glob("./months/*.webp", { eager: true, import: "default", query: "?inline" })

// "2027-06-15" → the picture's address
export function monthPicture(day) {
	return PICTURES[`./months/${day.slice(5, 7)}.webp`]
}
