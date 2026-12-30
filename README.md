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

| Folder       | What it holds                                                                      |
|--------------|------------------------------------------------------------------------------------|
| `format/`    | reads and writes the file                                                          |
| `page/`      | what one sees: React and plain CSS, built by Vite into one HTML file               |
| `native/`    | the window: `main.cc` for both systems, `mac.mm`, `windows.cc`, the web view header, the Windows package's `AppxManifest.xml` |
| `calendars/` | the bundled countries for 2027, written by `scripts/make_calendars.py`, and the pictures |
| `skill/`     | the format, for a person or an assistant                                           |
| `site/`      | the landing page                                                                   |

The page is compiled into the program and shown in the system's own web view (WebKit, WebView2). It calls the program's functions
directly, `window.writeFile(path, text)`, so there is no port and nothing to serve.

The holidays come from the Python package [holidays](https://github.com/vacanza/holidays). Check a day that matters, and change its
row if yours differs.

The twelve month pictures are the project's own, made on a Mac by `scripts/make_months.py` with the open model
[Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) (Apache 2.0).

## License

MIT. It carries [webview](https://github.com/webview/webview) (MIT), Microsoft's WebView2 header (its license is in `native/webview`), React
and js-yaml (MIT) icons of [Lucide](https://lucide.dev) (ISC) and flags of [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).
