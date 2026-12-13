<div align="center">

<img src="icons/icon48.png" width="100" height="100" alt="NesTAb Logo" />

# NesTAb

**NesTAb** — A minimal browser extension that saves your open tabs as named sessions so you can close them, free up RAM, and restore them anytime with one click. Built for people who live with too many tabs open and need a smarter way to manage them without losing anything.

[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)
[![Manifest](https://img.shields.io/badge/manifest-v3-green?style=flat-square)](manifest.json)
[![Browser](https://img.shields.io/badge/browser-Chrome%20%7C%20Opera-orange?style=flat-square)]()
[![Version](https://img.shields.io/badge/version-1.2-brightgreen?style=flat-square)]()

*Built for people who live with too many tabs open.*

<br/>

<img src="screenshots/sessions.png" width="380" alt="NesTAb popup showing saved sessions" />

</div>

---

## Why NesTAb?

Every browser session turns into tab chaos. You're afraid to close tabs because you'll lose them. So they pile up, eating RAM, slowing everything down.

NesTAb fixes that. Save your tabs into named sessions, close them guilt-free, and bring them back whenever you need them.

---

## Features

| | Feature | Description |
|---|---|---|
| 💾 | **Save sessions** | Save all or selected tabs into a named session |
| ✅ | **Selective saving** | Pick exactly which tabs to save before closing |
| ↗️ | **Restore sessions** | Reopen every tab from a saved session instantly |
| ✏️ | **Edit sessions** | Rename, remove, or add new tabs to any session |
| ➕ | **Add tabs in edit** | Add currently open tabs to an existing session while editing |
| ✕ | **Close matching tabs** | Close open tabs that belong to a saved session |
| ⚡ | **Close all tabs** | Clear the window and open a fresh tab |
| 📥 | **Import sessions** | Restore sessions from a JSON backup file |
| 📤 | **Export sessions** | Backup all sessions as a JSON file |
| 🛡️ | **Safe deletions** | Every destructive action asks for confirmation |
| 💽 | **Persistent storage** | Sessions survive popup close and browser restarts |

---

## Install

### Chrome
```bash
1. Go to chrome://extensions
2. Enable Developer mode (top right toggle)
3. Click Load unpacked → select the nestab folder
```

### Opera
```bash
1. Go to opera://extensions
2. Enable Developer mode (top right toggle)
3. Click Load unpacked → select the nestab folder
```

---

## How to use

**1. Save a session**
Click the NesTAb icon → click **Save Session** → name it → select tabs → confirm

**2. Manage sessions**
Each saved session has four action buttons:

| Button | Action |
|--------|--------|
| ✏️ Pencil | Edit session name, remove tabs, or add new open tabs |
| ↗️ Restore | Reopen all saved tabs in new tabs |
| ✕ X | Close currently open tabs matching this session |
| 🗑️ Trash | Delete the session permanently |

**3. Free up RAM**
Click **Close All Tabs** to clear your window instantly.

---

## Screenshots

<div align="center">

| Saved sessions | Choose tabs to save | Edit a session |
|:---:|:---:|:---:|
| <img src="screenshots/sessions.png" width="260" alt="List of saved sessions" /> | <img src="screenshots/save.png" width="260" alt="Checklist of tabs to save" /> | <img src="screenshots/edit.png" width="260" alt="Session edit panel" /> |

</div>

---

## Tech stack

- HTML · CSS · Vanilla JavaScript
- Chrome Extension Manifest V3
- `localStorage` for session persistence
- Google Material Symbols (outline) via CDN

---

## Roadmap

- [ ] Cloud sync across devices
- [ ] Auto-save session on window close
- [ ] Keyboard shortcuts
- [ ] Firefox support

---

## License

MIT © 2026 — Built for personal use, free for everyone.

---

<div align="center">

Made with focus by a developer tired of tab chaos.

⭐ Star this repo if NesTAb saves your RAM

</div>
