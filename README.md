# Daymark

![Daymark icon](docs/store/icon128.png)

**See what remains. Protect what matters.**

Daymark is a local-first Chrome extension that keeps the time left in your day and work window visible on every website. It adds a thin ambient rail, a focused new-tab clock, daily to-dos, and a deliberate pause before distracting sites.

| Use Daymark | Link | Status |
| --- | --- | --- |
| Website | [captaincw73.github.io/Daymark](https://captaincw73.github.io/Daymark/) | Public site and privacy policy |
| Chrome | Chrome Web Store link added after approval | Submission package ready |
| Source | [Build and load locally](#install-from-source) | Latest development version |

![Daymark new tab](docs/store/screenshot-newtab-1280x800.png)

## Features

- Live day and work-window countdowns.
- Thin right-edge rail with hover-only labels.
- Optional pause before YouTube, Reddit, Instagram, X, and TikTok.
- Per-site time-cost estimate and five-second decision gate.
- Unlimited local daily to-dos.
- One-hour focus pause that resumes where it stopped.
- Hourly badge and focus-window notifications.
- Local-only storage. No account, analytics, ads, or cloud sync.
- Reduced-motion support and Shadow DOM isolation.

## Install from source

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/captainCW73/Daymark.git
cd Daymark
npm install
npm run build
```

Then:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the generated `dist/` folder.

Chrome does not allow extensions on internal `chrome://` pages or the Chrome Web Store.

## Development

```bash
npm run dev
```

Useful routes:

- `/popup.html?demo=1`
- `/newtab.html?demo=1`
- `/options.html`
- `/beacon-preview.html`
- `/beacon-preview.html?distraction=1`

Run checks:

```bash
npm run typecheck
npm test
npm run build
```

## Website

The marketing site lives in [`website/`](website/).

```bash
cd website
npm install
npm run dev
```

The site includes the public privacy policy at `/privacy/` and four optimized, seamless product demonstrations under `website/public/videos/`. Pushes to `main` deploy through [GitHub Pages](.github/workflows/pages.yml).

## Project structure

```text
src/extension/   Chrome service worker and content scripts
src/components/  Countdown, progress, task, and surface UI
src/domain/      Time, state, and storage logic
public/          Manifest and extension icons
docs/            PRD, store listing, brand, and screenshots
website/         Daymark marketing website
```

## Privacy

Daymark stores schedules, to-dos, pause state, site rules, and local usage totals through Chrome extension storage on the user's device. It does not sell or transfer user data. See [PRIVACY.md](PRIVACY.md).

## Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first so the approach can be discussed.

1. Fork the repository.
2. Create a focused branch.
3. Run type checks, tests, and builds.
4. Open a pull request explaining the user impact.

## License

[MIT](LICENSE) © 2026 C&J Studios.
