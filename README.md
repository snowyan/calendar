# Calendar

A calendar for the Mac and Windows that lives in one Markdown file a year, on your own computer: your photo behind it, a widget on
the desktop, the holidays of any countries, each in its colour. No account and no server.

- **Get it**: the [releases](https://github.com/knockdata/calendar/releases/latest), or the [landing page](https://knockdata.github.io/calendar/)
- **Your files**: the folder `Calendar` in your home folder, one `<name>.calendar.md` a year. Change one in any editor and the app follows
- **A ready one**: [calendars/](calendars/), 28 countries; paste a file's link into the app's Calendars
- **Written by AI**: [skill/SKILL.md](skill/SKILL.md), for any AI assistant; it also describes the format

## Build it

```sh
npm install
npm run build          # build/Calendar.app on a Mac; with zig also build/Calendar-windows-x64.exe and -arm64.exe
npm run dev            # the page alone, in the browser
```

A Mac needs the Xcode command line tools (`xcode-select --install`). Windows needs [zig](https://ziglang.org/download/), which also
compiles the Windows app on a Mac or on Linux. Node only builds: the app holds none.

## How it is made

| Folder       | What it holds                                                                      |
|--------------|------------------------------------------------------------------------------------|
| `format/`    | reads and writes the file                                                          |
| `page/`      | what one sees: React and plain CSS, built by Vite into one HTML file               |
| `native/`    | the window: `main.cc` for both systems, `mac.mm`, `windows.cc`, the web view header |
| `calendars/` | the bundled countries, written by `scripts/make_calendars.py`                      |
| `skill/`     | the format, for a person or an assistant                                           |
| `site/`      | the landing page                                                                   |

The page is compiled into the program and shown in the system's own web view (WebKit, WebView2). It calls the program's functions
directly, `window.writeFile(path, text)`, so there is no port and nothing to serve.

The holidays come from the Python package [holidays](https://github.com/vacanza/holidays). Check a day that matters, and change its
row if yours differs.

## License

MIT. It carries [webview](https://github.com/webview/webview) (MIT), Microsoft's WebView2 header (its license is in `native/webview`), React
and js-yaml (MIT) icons of [Lucide](https://lucide.dev) (ISC) and flags of [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).
