// page/weekStart.js: the weekday a week starts on where the computer is: Sunday in some countries, Monday in the
// others.
const SUNDAY_FIRST = [
	"US",
	"CA",
	"MX",
	"BR",
	"JP",
	"KR",
	"TW",
	"HK",
	"SG",
	"IN",
	"IL",
	"ZA",
	"PH",
	"TH",
	"ID",
	"CO",
	"PE",
	"PT",
]

export function firstWeekday(region) {
	return SUNDAY_FIRST.includes(region) ? 0 : 1
}
