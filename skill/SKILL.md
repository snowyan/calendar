---
name: calendar
description: Write or change a calendar for the Calendar app: one Markdown file a year, <name>.calendar.md, with holidays by country, sticker kinds and dated cards. Use when somebody wants a calendar, a year plan, holidays, birthdays or a schedule as such a file.
---

# A calendar is one Markdown file

Ask what is missing: the year, whose holidays, what to put on which day. Then answer with the whole file, in one code block and
nothing after it, so it can be pasted into the app (Calendars, Import from a Link or AI) or saved as `<name>.calendar.md` in the
folder `Calendar` of the person's home folder. Name it by what it holds: `sweden2027.calendar.md`, `family2027.calendar.md`.

## The whole file

````markdown
---
stack: family2027
title: Family 2027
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
    year: 2027
---

# Family 2027

## countries

| country | colour  |
|---------|---------|
| Sweden  | red     |
| China   | #3b78ad |

## holidays

| day        | title          | country |
|------------|----------------|---------|
| Sunday     |                | Sweden  |
| 2027-06-26 | Midsommardagen | Sweden  |
| 2027-02-06 | 春节           | China   |

## stickers

| sticker  | icon         | colour |
|----------|--------------|--------|
| birthday | lucide-cake  | orange |
| trip     | lucide-plane | blue   |

## cards

| day        | sticker  | title  | description     | done |
|------------|----------|--------|-----------------|------|
| 2027-06-12 | birthday | Elsa 7 | Cake at three   |      |
| 2027-06-19 | trip     | Ferry  | Leaves at 09:40 |      |
````

## Rules

- Between the two `---` lines keep every line as above; change only `stack`, `title` and `year`. `stack` is the file's name.
- A day is `2027-06-12`, always ten characters. In `holidays` it may also be a weekday in English, `Sunday`: every one of them.
- A row in `holidays` is all that makes a day a holiday. The number of the day takes the country's colour. Leave a day out, or add
  one of the person's own, as they like.
- Write a holiday's title in the country's own language. Do not guess a date that moves (Easter, Midsummer, the lunar new year, a
  bridge day a government announces): look it up, or say which ones to check.
- `countries` gives each country in `holidays` its colour. Use colours that are told apart, the first `red`.
- A card's `sticker` is a name from `stickers`. `done` is `yes` or empty. One card a day: a trip of five days is five cards, or one
  on the first day that says so in `description`.
- No `|` and no line break inside a cell. A table may be empty, its two first lines stay.
- Colours: `white cream yellow orange pink red purple blue green grey black`, or `#rrggbb`.
- Icons, written `lucide-<name>`: pin cake plane pill backpack party-popper volleyball music shopping-cart book-open pizza
  briefcase gift car dog cat sprout lightbulb star heart phone brush-cleaning dumbbell palette gamepad-2 apple coffee pencil wrench
  wallet tree-pine house baby sun moon snowflake umbrella tent bike train-front ship camera film ticket utensils wine beer
  stethoscope syringe scissors graduation-cap church flag flame users user video laptop receipt landmark key bell map-pin trophy
  footprints palmtree. An icon may also be one letter or character.

## How it looks

Optional, under `year:` in the same page, a line a part:

```yaml
    parts:
      photo: picture lake, place top, area 35, transparency 30
      photo 2027-06: picture midsummer
      day: background cream, corner 8
      day holiday: background pink
      day 2027-12-24: background green
      number: size 18, bold yes
```

- `photo`: the background. `place` is the side where the photo is seen alone (`top bottom left right`), `area` how much of the page that is,
  in per cent, `transparency` how much of the photo shows through the calendar itself, 0 to 100 (35 unless given). The picture is
  easiest chosen in the app, which writes it into the file under `## pictures`. A picture's name may also be a file beside the
  calendar, `lake.jpg`.
- A part may be set for `weekend`, `holiday`, `today` or one date alone, as `day holiday` above.
- Parts: `title`, `weekday`, `day`, `number`, `sticker`. What can be set: `background`, `colour`, `border` (`2 red`), `corner`, `padding`,
  `shadow yes`, `font` (`hand marker sans serif mono rounded`), `size`, `bold yes`.

## Changing a calendar

Given a file, change only what was asked and give the whole file back: every other row, the lines between the `---`, and a line that
starts with `[name]: data:image/` stay exactly as they are.
