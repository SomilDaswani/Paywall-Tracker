# Paywall Bypass Tracker

A Chrome extension that automatically detects paywalled pages and surfaces archive alternatives — directly in your browser.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## What it does

- Detects paywall pages automatically using DOM selectors and text heuristics
- Logs every paywalled article with title, URL, and timestamp
- Checks the Wayback Machine for an archived snapshot
- Shows a floating **"Open in Freedium"** button directly on the paywalled page
- Popup lists all detected articles with one-click bypass options

---

## Bypass options

| Service | Best for |
|---|---|
| [Freedium Mirror](https://freedium-mirror.cfd) | Medium articles |
| [archive.ph](https://archive.ph) | General news sites |
| [RemovePaywalls](https://removepaywalls.com) | Broad coverage |
| [ReadMedium](https://readmedium.com) | Medium fallback |
| Wayback Machine | Any archived page |

> These are third-party services. Availability may vary.

---

## Installation (Developer Mode)

1. Clone this repo
   ```bash
   git clone https://github.com/YOUR_USERNAME/paywall-tracker.git
   ```

2. Open Chrome and go to `chrome://extensions`

3. Enable **Developer mode** (top right toggle)

4. Click **Load unpacked** and select the `paywall-tracker` folder

5. The extension icon will appear in your toolbar

---

## Project structure

```
paywall-tracker/
├── manifest.json       # Extension config (Manifest V3)
├── background.js       # Service worker — handles storage and Wayback API calls
├── content.js          # Injected into pages — detects paywalls, injects bypass button
└── popup/
    ├── popup.html      # Extension popup UI
    ├── popup.js        # Reads log from storage, renders article list
    └── popup.css       # Popup styles
```

---

## How it works

**Detection (`content.js`)** runs on every page after load. It checks for paywall-specific DOM selectors (e.g. `[class*="paywall"]`, Piano.io classes) and scans the page body for common paywall phrases. If a match is found, it fires a message to the background service worker and injects a floating bypass button.

**Storage (`background.js`)** receives the message, deduplicates by URL, calls the [Wayback Machine Availability API](https://archive.org/wayback/available) to check for an existing snapshot, and saves the entry to `chrome.storage.local`. It also updates the badge count on the extension icon.

**Popup (`popup.js`)** reads the log from storage and renders each entry with all bypass links. Clicking any link opens it in a new tab via `chrome.tabs.create()`.

---

## Chrome APIs used

- `chrome.storage.local` — persistent article log
- `chrome.runtime` — content script ↔ background messaging
- `chrome.tabs` — open bypass links in new tabs
- `chrome.action` — badge count on extension icon
- `chrome.scripting` — content script injection

---

## Known limitations

- Paywall detection is heuristic-based — may produce false positives on some subscription modal UIs
- Hard paywalls (where content is never sent to the browser) cannot be bypassed via DOM manipulation — external services are the only option
- Bypass services are third-party and may go down or get blocked without notice
- Tested primarily on Medium — coverage on other sites varies

---

## Built with

- Vanilla JS (no frameworks)
- Chrome Extension Manifest V3
- [Wayback Machine API](https://archive.org/help/wayback_api.php) (free, no key required)

---

## License

MIT