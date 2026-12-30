# Calendar

A calendar for the Mac and Windows that lives in one Markdown file, for 2027, on your own computer: a picture for every month or your own photo behind it, a
widget on the desktop, the holidays of any countries, each in its colour. No account and no server.

- **Get it**: the [releases](https://github.com/snowyan/calendar/releases/latest), or the [landing page](https://snowyan.github.io/calendar/)
- **Your files**: the folder `Calendar` in your home folder, `<name>.calendar.md` and the folder `pictures`. Change one in any editor and the app follows
- **A ready one**: [calendars/](calendars/), 28 countries; paste a file's link into the app under Settings, Calendars
- **Backgrounds**: a line a month in the file, `photo 2027-06: picture pictures/june.webp, place left, area 33, transparency 100, buttons 100`. Put your own photo or a short video in `pictures` and
  name it there; a video plays once when its month opens and stays on its last frame, or open Settings (the gear) in the app. `transparency` and `buttons` say how much of it shows through the days and the buttons
- **Quotes**: a row each for the cover and the months in the table `quotes`, none without a row. Drag one to move it; the words and the font are under
  Settings, Quotes
- **Written by AI**: [skill/SKILL.md](skill/SKILL.md), for any AI assistant; it also describes the format. `calendar-skill.zip` in the releases is the same as a folder,
  with every country and the pictures. The app imports what the assistant makes, as text or as a zip

## Story of the Calendar

### Background of Custom Digital Calendar:

At the beginning of every year, I buy two things: a calendar and a notebook.
My calendar helps me look ahead — to plan my days and goals. My notebook helps me look within — to capture thoughts, reflect on experiences, and see how much I have grown.

### Plan:

During the Christmas holidays, I decided to give myself a New Year's gift: building my own digital calendar that combines both.

### How:

- Start with Claude code
- Spent most of my time giving instructions to AI agents, watching, waiting, and testing again and again. Sometimes, I just couldn't stop. Ideas kept coming, and I was amazed at how quickly they could turn into reality.
- It took almost three days to build version 1.0 of my digital calendar It's desktop-only for now, meets my basic needs for calendar and notebook. and still has plenty of room for new features.

### Feeling:

- It almost feels like AI agents have stolen my favourite part of software development — writing code. And honestly, they do it remarkably well.

- As a software engineer who genuinely loves coding, I find this both exciting and a little bittersweet.

- But perhaps the joy of building software isn't disappearing. It's simply changing.

- My engineering experience and logical thinking still matter. Knowing how to break down problems, ask the right questions, and evaluate the results makes a real difference.

- I write less code, but I find myself creating more, exploring more, and learning more.

- This experience reminded me that AI can make software development incredibly fast, but building a reliable product that people genuinely enjoy using still takes time, engineering judgment, attention to detail, and people who truly care.

- My deepest respect goes to everyone building their own product. Nothing is quite as easy as it looks.

- This is my real experience with vibe coding — a mix of excitement, curiosity, frustration, admiration, and a little nostalgia.

## Build it

```sh
npm install
npm run build          # build/Calendar.app on a Mac; with zig also the Windows programs, build/windows-x64 and -arm64
npm run pack           # dist/: the .dmg; on Windows (its SDK) Calendar-windows-x64.msix and -arm64.msix
npm run dev            # the page alone, in the browser
```

A Mac needs the Xcode command line tools (`xcode-select --install`). Windows needs [zig](https://ziglang.org/download/), which also
compiles the Windows app on a Mac or on Linux. Node only builds: the app holds none.

## How it is made

| Folder       | What it holds                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `format/`    | reads and writes the file                                                                                                     |
| `page/`      | what one sees: React and plain CSS, built by Vite into one HTML file                                                          |
| `native/`    | the window: `main.cc` for both systems, `mac.mm`, `windows.cc`, the web view header, the Windows package's `AppxManifest.xml` |
| `calendars/` | the bundled countries for 2027, written by `scripts/make_calendars.py`, and the pictures                                      |
| `skill/`     | the format, for a person or an assistant                                                                                      |
| `site/`      | the landing page                                                                                                              |

The page is compiled into the program and shown in the system's own web view (WebKit, WebView2). It calls the program's functions
directly, `window.writeFile(path, text)`, so there is no port and nothing to serve.

The holidays come from the Python package [holidays](https://github.com/vacanza/holidays). Check a day that matters, and change its
row if yours differs.

The twelve month pictures are the project's own, made on a Mac by `scripts/make_months.py` with the open model
[Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) (Apache 2.0).

## License

MIT. It carries [webview](https://github.com/webview/webview) (MIT), Microsoft's WebView2 header (its license is in `native/webview`), React
and js-yaml (MIT) icons of [Lucide](https://lucide.dev) (ISC) and flags of [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).
