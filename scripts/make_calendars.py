"""scripts/make_calendars.py: the bundled calendars, calendars/<country>2027.calendar.md, a file a country,
and calendars/countries.json, which country goes with a computer's region. The days come from the Python package holidays,
each with its name in the country's own language.
	uv run --no-project --with holidays python scripts/make_calendars.py
A file is written anew each time: these are the bundled ones, nobody's own."""
import json
import sys
from datetime import date, timedelta
from pathlib import Path
import holidays

# the file's name: the title, the region, the language, the part of the country the days hold for
COUNTRIES = {
	"australia": ("Australia", "AU", "en_AU", None), "austria": ("Austria", "AT", "de", None),
	"belgium": ("Belgium", "BE", "nl", None), "brazil": ("Brazil", "BR", "pt_BR", None),
	"canada": ("Canada", "CA", "en_CA", None), "china": ("China", "CN", "zh_CN", None),
	"czechia": ("Czechia", "CZ", "cs", None), "denmark": ("Denmark", "DK", "da", None),
	"england": ("England", "GB", "en_GB", "ENG"), "finland": ("Finland", "FI", "fi", None),
	"france": ("France", "FR", "fr", None), "germany": ("Germany", "DE", "de", None),
	"india": ("India", "IN", "en_IN", None), "ireland": ("Ireland", "IE", "en_IE", None),
	"italy": ("Italy", "IT", "it_IT", None), "japan": ("Japan", "JP", "ja", None),
	"mexico": ("Mexico", "MX", "es", None), "netherlands": ("Netherlands", "NL", "nl", None),
	"norway": ("Norway", "NO", "no", None), "poland": ("Poland", "PL", "pl", None),
	"portugal": ("Portugal", "PT", "pt_PT", None), "singapore": ("Singapore", "SG", "en_SG", None),
	"south_korea": ("South Korea", "KR", "ko", None), "spain": ("Spain", "ES", "es", None),
	"sweden": ("Sweden", "SE", "sv", None), "switzerland": ("Switzerland", "CH", "de", None),
	"turkey": ("Turkey", "TR", "tr", None), "usa": ("USA", "US", "en_US", None),
}
STICKERS = [
	("birthday", "lucide-cake", "orange"), ("trip", "lucide-plane", "blue"), ("doctor", "lucide-stethoscope", "red"),
	("school", "lucide-backpack", "green"), ("party", "lucide-party-popper", "pink"), ("task", "lucide-pin", "yellow"),
]
FRONT = """---
stack: {name}
title: {title}
background:
  day:         date, today
  sticker:     choice, stickers
  title:       text
  description: text
  done:        check
pages:
  - layout: calendar
    day: day
    shows: sticker
    year: {year}
    parts:
{photos}
---
"""
YEAR = 2027
MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
FOLDER = Path(__file__).resolve().parent.parent / "calendars"


# "june" → "june.mp4", or "june.webp" when it has no video
def picture(word):
	return f"{word}.mp4" if (FOLDER / "pictures" / f"{word}.mp4").exists() else f"{word}.webp"


# the same lines as format/monthPictures.js
PHOTOS = f"      photo cover: picture pictures/{picture('cover')}, buttons 100\n" + "\n".join(
	f"      photo {YEAR}-{number:02}: picture pictures/{picture(month)}, place left, area 33, transparency 100, buttons 100" for number, month in enumerate(MONTHS, 1)
)
QUOTES = [
	(row["month"] if row["month"] == "cover" else f"{YEAR}-{row['month']}", row["quote"].replace("\n", "<br>"), row["author"])
	for row in json.loads((FOLDER / "quotes.json").read_text(encoding="utf-8"))
]


# a holiday's words for a small cell; China's rest day "moved from another date" is named by the usual word for it
def plain(words):
	return "调休" if words.startswith("休息日（") else words.replace("|", "/")


def wide(text):
	"""how many columns a text takes in a fixed-width font: a Chinese or a Japanese letter takes two"""
	return sum(2 if ord(letter) > 0x2E7F else 1 for letter in text)


def table(names, rows):
	widths = [max(3, *(wide(row[index]) for row in [names, *rows])) for index in range(len(names))]
	line = lambda cells: "| " + " | ".join(cell + " " * (width - wide(cell)) for cell, width in zip(cells, widths)) + " |"
	return "\n".join([line(names), "|" + "|".join("-" * (width + 2) for width in widths) + "|", *map(line, rows)])


def edges(year):
	"""the first and the last day seen in the year's January and December, a week starting on Sunday or on Monday"""
	first, last = date(year, 1, 1), date(year, 12, 31)
	return (min(first - timedelta(first.isoweekday() % 7), first - timedelta(first.weekday())),
		max(last + timedelta(6 - last.isoweekday() % 7), last + timedelta(6 - last.weekday())))


def calendar_of(country, year):
	title, region, language, part = COUNTRIES[country]
	first, last = edges(year)
	days = holidays.country_holidays(region, years=[year - 1, year, year + 1], language=language, subdiv=part)
	rows = [("Sunday", "", title), *((str(day), plain(words), title) for day, words in sorted(days.items()) if first <= day <= last)]
	return "\n".join([
		FRONT.format(name=f"{country}{year}", title=f"{title} {year}", year=year, photos=PHOTOS), f"# {title} {year}", "",
		"## countries", "", table(["country", "colour"], [(title, "red")]), "",
		"## holidays", "", table(["day", "title", "country"], rows), "",
		"## stickers", "", table(["sticker", "icon", "colour"], STICKERS), "",
		"## cards", "", table(["day", "sticker", "title", "description", "done"], []), "",
		"## quotes", "", table(["page", "quote", "author"], QUOTES), "",
	])


for country in COUNTRIES:
	(FOLDER / f"{country}{YEAR}.calendar.md").write_text(calendar_of(country, YEAR), encoding="utf-8")
print(f"✓ {FOLDER}: {len(COUNTRIES)} countries")
countries = [
	{"name": title, "file": name, "region": region, "flag": f"{region}-{part}" if part else region}
	for name, (title, region, _, part) in COUNTRIES.items()
]
(FOLDER / "countries.json").write_text(json.dumps(countries, indent="\t", ensure_ascii=False) + "\n", encoding="utf-8")
print(f"✓ {FOLDER / 'countries.json'}")
