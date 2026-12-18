<div align="center">

<img src="icons/icon128.png" width="100" height="100" alt="NesTab logo" />

# NesTab

**Save your open tabs as named sessions, close them, and bring them back with one click.**

A small, fast browser extension for people who live with too many tabs open.

[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#license)
[![Manifest](https://img.shields.io/badge/manifest-v3-green?style=flat-square)](manifest.json)
[![Browser](https://img.shields.io/badge/browser-Chrome%20%7C%20Opera-orange?style=flat-square)](#install)
[![Version](https://img.shields.io/badge/version-1.3.2-brightgreen?style=flat-square)](#changelog)

<br/>

<img src="screenshots/sessions.png" width="380" alt="NesTab popup showing saved sessions" />

</div>

---

## Why NesTab?

Tabs pile up because closing them feels like losing them. They eat memory, slow the browser down, and make the one tab you need hard to find.

NesTab lets you save a group of tabs as a named session, close them without worry, and reopen them whenever you need them.

---

## Features

| | Feature | Description |
|---|---|---|
| 💾 | **Save sessions** | Save all or just the tabs you pick into a named session; the saved tabs close for you |
| ↩️ | **Restore sessions** | Reopen every tab from a session in one click |
| ✏️ | **Edit sessions** | Rename a session, drop tabs, or add tabs that are open right now |
| ✖️ | **Close matching tabs** | Close the open tabs that belong to a session |
| ⚡ | **Close all tabs** | Clear the window and start with a fresh tab |
| 📤 | **Export and import** | Back up all sessions to a JSON file and restore them later |
| 🛡️ | **Safe by default** | Every destructive action asks for confirmation first |
| 🚀 | **Fast and offline** | Icons and favicons are bundled or local, so the popup makes no network requests |
| ♿ | **Accessible** | Labelled controls, keyboard support, and <kbd>Esc</kbd> to back out of anything |

---

## Install

**Opera Add-ons:** submitted and waiting for review. The link goes here once it's approved.

Until then, load it unpacked. First get the files, either way:

- **Download:** grab `NesTab-vX.Y.Z.zip` from the [latest release](https://github.com/bharathselvas/NesTab/releases/latest) and unzip it into a new folder, for example `nestab`
- **Clone:** `git clone https://github.com/bharathselvas/NesTab.git`

**Chrome**

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select the `nestab` (or cloned `NesTab`) folder

**Opera**

1. Open `opera://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select the `nestab` (or cloned `NesTab`) folder

> **Updating:** replace the files with the new release (or `git pull`), then click the reload icon on the NesTab card in the extensions page. Version 1.3 adds the `favicon` permission, so Chrome may ask you to re-enable the extension.

---

## How to use

**Save a session**
Click the NesTab icon → **Save Session** → enter a name (or leave it blank to use the date and time) → tick the tabs to keep → **Save & Close Selected**. The tab you're on stays open.

**Manage a session**
Each saved session has four buttons:

| Button | What it does |
|--------|--------|
| ✏️ Edit | Rename the session, untick tabs to remove them, or add tabs that are open now |
| 🕘 Restore | Reopen all of the session's tabs in the background |
| ✖️ Close | Close the open tabs whose addresses match this session |
| 🗑️ Delete | Delete the session (asks first) |

**Clear the window**
**Close All Tabs** closes every tab in the current window and leaves one new tab.

**Back up**
Use the ⬇️ export and ⬆️ import buttons in the header to save or load a JSON backup.

---

## Screenshots

<div align="center">

| Saved sessions | Choose tabs to save | Edit a session |
|:---:|:---:|:---:|
| <img src="screenshots/sessions.png" width="260" alt="List of saved sessions" /> | <img src="screenshots/save.png" width="260" alt="Checklist of tabs to save" /> | <img src="screenshots/edit.png" width="260" alt="Session edit panel" /> |

</div>

---

## Privacy and permissions

Your sessions are stored only in your browser. NesTab has no server, no account, and no tracking, and the popup makes no network requests.

| Permission | Why it's needed |
|---|---|
| `tabs` | Read the open tabs' titles and addresses to save, restore, and close them |
| `favicon` | Show site icons from the browser's own cache instead of fetching them from websites |

---

## Tech stack

- HTML, CSS, and plain JavaScript, with no framework and no build step
- Chrome Extension Manifest V3
- `localStorage` for saved sessions, with versioned migrations
- Material Symbols (outlined) icons bundled as inline SVG
- `generate_icons.py` (Python and Pillow) creates the extension icons

```
NesTab/
├── manifest.json      # extension manifest
├── popup.html         # popup markup
├── popup.js           # all popup logic
├── style.css          # popup styles
├── icons/             # extension icons (16, 48, 128 px)
└── generate_icons.py  # regenerates the icons
```

---

## Changelog

### 1.3.2
- **Fixed icons:** the toolbar and store icons are now proper 16, 48 and 128 px squares
- The release zip has the extension files at the top level, ready for store upload
- New screenshots

### 1.3.1
- Renamed from "NesTAb" to **NesTab** for consistent spelling. Saved sessions are kept

### 1.3
- **Faster popup:** no web font download, and each session's edit panel is built only when you open it
- **Works offline:** favicons come from the browser's local cache instead of remote sites
- **Fix:** cancelling an edit now discards it, so reopening shows the session as saved

### 1.2
- Edit sessions: rename, remove tabs, and add open tabs
- Import and export sessions as JSON
- Screen reader and keyboard improvements
- Fixes: saving the selected tabs, Close All finishing reliably, no more double-escaped text

---

## Roadmap

- [ ] Cloud sync across devices
- [ ] Auto-save a session when a window closes
- [ ] Keyboard shortcuts
- [ ] Firefox support
- [ ] Publish to the Chrome Web Store
- [ ] Publish to Opera Add-ons (submitted, in review)

---

## License

MIT © 2026. Free for everyone to use and change. See [LICENSE](LICENSE).

---

<div align="center">

Made by a developer tired of tab chaos.

⭐ Star the repo if NesTab tames your tabs.

</div>
