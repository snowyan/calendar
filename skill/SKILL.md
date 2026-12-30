---
name: calendar
description: Write or change a calendar for the Calendar app: one Markdown file for 2027, <name>.calendar.md, with holidays by country, sticker kinds, dated cards and a quote for the cover and each month. Can also make a zip of it with pictures or short videos of the person's own, or with cartoon ones of them made after a photo they give: they walk in from the left when the month opens and come to rest. Use when somebody wants a calendar, a year plan, holidays, birthdays or a schedule as such a file.
---

# A calendar is one Markdown file

The year is 2027. Ask what is missing: whose holidays, what to put on which day. Name the file by what it holds:
`sweden2027.calendar.md`, `family2027.calendar.md`. Then hand it over in one of two ways:

- **You can only write text**: answer with the whole file, in one code block and nothing after it. The person pastes it into the
  app (Settings, Calendars, Import).
- **You can write files**: make a zip, which the app takes whole (Settings, Calendars, Import Zip…), and give the person the zip:

  ```
  family2027.zip
    family2027.calendar.md
    pictures/          only the pictures of the person's own that the file names
      lake.jpg
  ```

  Pictures are `.jpg`, `.webp` or `.png`, wider than high, at least 1600 wide, each under 1 MB. Short videos are `.mp4` (h264, no
  sound), 2 to 5 seconds, each under 2 MB; the app opens none over 30 MB. The app has its own thirteen pictures already, as a
  still (`cover.webp`, `january.webp` to `december.webp`) and as a video (`june.mp4`), so leave those out; give your own other names.

When this file came in a folder, `calendars/` beside it holds a calendar for each of 28 countries, `calendars/sweden2027.calendar.md`,
with the holidays of 2027 and their names: take the rows from there and do not guess them. `calendars/pictures/` holds the app's
own pictures: look at them before you make or choose others that should go with them.

## Pictures and short videos from a photo the person gives

A photo of themselves, their child, their dog or a place, given for the calendar, is a reference: make **cartoon pictures after it**, in the
style of the app's own, not the photo itself. Put the photo in as it is only when they ask for that.

1. **You need to be able to make pictures from a picture.** If you cannot, say so, give the words of step 3 for a tool that can,
   and offer to use the photo as it is.
2. Look at the photo and note what makes the one in it known: hair, its colour and length, skin tone, glasses, beard, freckles, build,
   roughly how old; for an animal its breed and markings. Keep these in every picture; the clothes, the place and the light change with the month.
3. Make one picture first, of the month that comes next, with the photo as its reference, and ask whether they like it before
   you make more. The words:

   > The person in the reference photo as a character in a stylized animated film: a likeness, not a copy of the photo. Painterly digital
   > sculpture with visible brush texture, muted warm palette, low sun from behind. *What you noted in step 2.* Full body in view, out for a
   > walk, dressed for *the month and its weather*. They stand in the left third of a wide picture; the rest is *a place in that
   > season*, melted into creamy blur with big round bokeh. No words, no other people.

   More than one in the photo: all of them, together in the left third.
4. Then the others they want, all twelve and a cover if they say so. Give each the photo **and** the first picture they liked as
   references, so that it stays the same character. In the cover the character may stand in the middle.
5. Each picture is 1420 by 1024 or larger in that shape (the cover 1920 by 1024), `.jpg` or `.webp`, under 1 MB. Name them by
   month, `pictures/my_june.jpg`, and name them in the file with the same places as the app's own:
   `photo 2027-06: picture pictures/my_june.jpg, place left, area 33, transparency 100, buttons 100`.
6. A picture shows no one worse than the photo does, and the photo itself does not go into the zip.

### Then a short video of each

The app plays a month's video once, without sound, when the month opens, and stays on its last frame. So each video ends in the very
picture you made above: the character walks in from the left and comes to rest where the picture has them.

1. **You need to be able to make a video that ends in a given picture** (a last frame, or a first and a last one). If you cannot, stop
   here: the pictures are a whole calendar without videos. Say so, and give the words of step 3 for a tool that can.
2. Make the month's place without the character first, the same picture with nobody in it: that is the first frame. The month's
   picture is the last one.
3. 2 to 3 seconds at 24 pictures a second, in the picture's own size and shape: two or three steps bring them in, and in a longer
   video they glide or stand about. What they hold in the picture they hold from the first moment. If the tool takes a picture for a moment
   in between, give it, a third of a second in, the character of the still set one whole stride back. The words:

   > The empty place in the first frame. *The character, as in step 2 above* walks in from beyond the left edge at an easy pace, seen from
   > the side, facing right: each foot is set down and stays on the ground while the other passes it, the arms swing a little, *what they hold* is in their hand from the start, hair
   > and clothes move with the steps. In the last second they slow down and come to rest exactly as in the last frame. The camera
   > stands still, the background stands still, the light does not change. One person only, no words, no cut, no zoom.

   A character who looks to the left in the picture walks in from the right: they never walk backwards.
4. Make one, and look at twelve of its frames side by side before you make more: two legs and two feet in each, no foot sliding,
   the face the same throughout, no second person, the background still, the last frame the picture itself. Make it again
   when one of these is wrong; keep the still for a month that never comes out right.
5. Save it as `.mp4` (h264, `yuv420p`, no sound, under 2 MB) and name it in the month's line in place of the picture:
   `photo 2027-06: picture pictures/my_june.mp4, place left, area 33, transparency 100, buttons 100`.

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
    parts:
      photo cover: picture pictures/cover.mp4, buttons 100
      photo 2027-01: picture pictures/january.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-02: picture pictures/february.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-03: picture pictures/march.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-04: picture pictures/april.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-05: picture pictures/may.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-06: picture pictures/june.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-07: picture pictures/july.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-08: picture pictures/august.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-09: picture pictures/september.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-10: picture pictures/october.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-11: picture pictures/november.mp4, place left, area 33, transparency 100, buttons 100
      photo 2027-12: picture pictures/december.mp4, place left, area 33, transparency 100, buttons 100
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

## quotes

| page    | quote                                                         | author              |
|---------|---------------------------------------------------------------|---------------------|
| cover   | Only thoughts we have walked to are worth anything.           | Friedrich Nietzsche |
| 2027-01 | Amor fati: let that henceforth be my love!                    | Friedrich Nietzsche |
| 2027-10 | Season of mists and mellow fruitfulness,<br>Close bosom-friend of the maturing sun. | John Keats |
````

## Rules

- Between the two `---` lines keep every line as above; change only `stack` and `title`, and a `photo` line when
  the person wants another picture. `stack` is the file's name.
- A day is `2027-06-12`, always ten characters. In `holidays` it may also be a weekday in English, `Sunday`: every one of them.
- A row in `holidays` is all that makes a day a holiday. The number of the day takes the country's colour. Leave a day out, or add
  one of the person's own, as they like.
- January's and December's weeks also show a few days of 2026 and 2028: their holidays, `2028-01-01`, stand in `holidays` too.
- Write a holiday's title in the country's own language. Do not guess a date that moves (Easter, Midsummer, the lunar new year, a
  bridge day a government announces): look it up, or say which ones to check.
- `countries` gives each country in `holidays` its colour. Use colours that are told apart, the first `red`.
- A card's `sticker` is a name from `stickers`. `done` is `yes` or empty. One card a day: a trip of five days is five cards, or one
  on the first day that says so in `description`.
- A card may also be for a whole year, month or week, a resolution or something to do some time in it: its `day` is then `2027`, `2027-06`
  or `2027-W24` (the ISO week, always two figures). It has no `time`. The year's stand on the cover, a month's and a week's on the side
  the picture has to itself, in the month's and in the week's view.
- A card may have a time and, with it, up to two alarms: further columns `time`, `alarm` and `second alarm` at the table's end.
  `time` is `14:30`, on the 24-hour clock. An alarm is how long before it: `5 minutes`, `10 minutes`, `15 minutes`,
  `30 minutes`, `1 hour`, `2 hours`, `4 hours`, `12 hours`, `1 day` (also any other number of `minutes`, `hours` or `days`). All three may be empty; leave the columns out when no
  card has a time.

  ```
  | day        | sticker | title   | description | done | time  | alarm  | second alarm |
  |------------|---------|---------|-------------|------|-------|--------|--------------|
  | 2027-06-14 | doctor  | Dentist |             |      | 14:30 | 1 hour | 10 minutes   |
  ```
- No `|` inside a cell. A row is one line: a new line in a `description` is written `<br>`, a list's item `- milk` or `1. milk`, as
  `- milk<br>- bread`. A table may be empty, its two first lines stay.
- Colours, a sticker's too: `white cream yellow orange pink red purple blue green grey black`, or `#rrggbb`.
- Icons, written `lucide-<name>`: pin cake plane pill backpack party-popper volleyball music shopping-cart book-open pizza
  briefcase gift car dog cat sprout lightbulb star heart phone brush-cleaning dumbbell palette gamepad-2 apple coffee pencil wrench
  wallet tree-pine house baby sun moon snowflake umbrella tent bike train-front ship camera film ticket utensils wine beer
  stethoscope syringe scissors graduation-cap church flag flame users user video laptop receipt landmark key bell map-pin trophy
  footprints palmtree. An icon may also be one letter or character.

## Quotes

A quote stands on the cover and on each month, a row each in `quotes`, its page `cover` or `2027-06`. They are optional: a page without
a row, or a file without the table, shows none. Write them when the person wants them; when they say nothing of it, take the thirteen
from any file in `calendars/`, or leave the table out if you do not have that folder.

- **The person's own words** come first: a line they like, a family saying, a verse of a child's. Write it as given, with the author they
  name or an empty `author`.
- **Chosen ones** go by the person's taste (ask for an author or two they love) and by the month: its weather, its light, a beginning in
  January, a harvest in autumn. The app's own go round Nietzsche, with Shelley, Whitman, Emerson, Laozi, Keats and Thoreau between.
- **Only real ones.** Take a quote from the work itself, not from a page of quotes, and keep the work, the chapter and where you read it, to
  tell the person. Many a famous line is in no book. If you cannot check one, leave it out: a month without a quote is fine.
- Choose authors who died more than 70 years ago, and a translation as old, or translate it yourself and say so.
- One or two sentences, at most about 100 letters: it stands on a picture, in drawn letters. A new line in a verse is `<br>`.
- Quotes you **write** for the person carry no author, and you say that they are yours. Never put a name under words that person did not say.
- They may be in any language, Chinese too.

## How it looks

More lines under `parts:`, one a part:

```yaml
      photo 2027-06: picture pictures/lake.jpg, place top, area 35, transparency 30, buttons 50
      photo 2027-08: picture none
      quote: font chancery, across 0, down 12
      quote cover: across 100, down 60
      day: background cream, corner 8
      day holiday: background pink
      day 2027-12-24: background green
      number: "size 18, bold yes, colour #2f6f8f"
      number holiday: "colour #d02040"
```

- `photo cover`: the cover, the page before January, all picture with the year on it.
- `photo 2027-06`: the background of June. `picture` is a picture or a short video in the folder `pictures` beside the calendar, or `none`. The app puts its
  own there, `cover.mp4` and `january.mp4` to `december.mp4`: a woman walks into that season. The same name with `.webp`
  and `still yes` is her picture alone (`picture pictures/june.webp, still yes`). A video plays once when its month opens and
  stays on its last frame. `place` is the side where the
  picture is seen alone (`top bottom left right`), `area` how much of the page that is, in per cent, `transparency` how much of it shows through
  the calendar itself and `buttons` how much through the bar's buttons, each 0 to 100: 100 shows all of the picture, which is how it is
  unless given; with a busy photo, `transparency 40` makes the days easier to read. The app picks light or dark words by the picture.
- `quote`: how the quotes look, one for all: `font flowing` (as it is unless given), `chancery`, `brush` or `pen`, each drawn in the nearest letters
  the computer has, or the name of any font the person's computer has, `font Hoefler Text`; `weight thin`, `normal` or `bold`; `size small`, `medium` or `large`. `across` and `down` are where the quote stands on every month, in per cent of the room there is: 0 and 0
  the upper left corner, 100 and 100 the lower right one. `quote cover` is the cover's own place. Leave both lines out unless asked: the
  person moves a quote by dragging it, and picks the font, the weight and the size in Settings, Quotes.
- `number` with a `colour` is the colour of the normal days, `number holiday` that of the red ones, Sundays too; the names of the holidays
  keep their country's colour when there are several countries.
- A part may be set for `weekend`, `holiday`, `today` or one date alone, as `day holiday` above.
- Parts: `title`, `weekday`, `week` (the number of a week), `day`, `number`, `sticker`. What can be set: `background`, `colour`, `border` (`2 red`), `corner`, `padding`,
  `shadow yes`, `font` (`hand marker sans serif mono rounded`), `size`, `bold yes`.

## Changing a calendar

Given a file, change only what was asked and give the whole file back: every other row, the lines between the `---`, and a line that
starts with `[name]: data:image/` stay exactly as they are.
