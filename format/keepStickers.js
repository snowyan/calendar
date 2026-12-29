// format/keepStickers.js: a calendar that comes in keeps the stickers one has already: they are laid on top of its own.
import { withCardAdded, withoutCard } from "./cards.js"
import { readCalendar } from "./readCalendar.js"
import { withStickerAdded } from "./stickers.js"

function isSame(one, other) {
	return one.day === other.day && one.sticker === other.sticker && one.title === other.title
}

// text: the calendar that comes in; present: the one that is open, read. A sticker in both stays as it is in the open one; a kind only
// the open one has comes along. A calendar of another year stays as it is.
export function withStickersOf(text, present) {
	const incoming = readCalendar(text)
	let kept = text
	if (incoming.year === present.year) {
		const names = incoming.stickers.map((kind) => kind.name)
		const used = present.cards.map((card) => card.sticker)
		for (const kind of present.stickers.filter((each) => used.includes(each.name) && !names.includes(each.name))) {
			kept = withStickerAdded(kept, kind)
		}
		for (const card of incoming.cards.filter((each) => present.cards.some((own) => isSame(own, each)))) {
			kept = withoutCard(kept, card)
		}
		for (const { day, sticker, title, description, isDone, time, alarm, secondAlarm } of present.cards) {
			kept = withCardAdded(kept, { day, sticker, title, description, done: isDone ? "yes" : "", time, alarm, secondAlarm })
		}
	} else {
		// another year's days
	}
	return kept
}
