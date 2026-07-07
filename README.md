# Fluid Canvas

Your spatial, infinite knowledge workspace. Paste links, notes, PDFs, and images — they automatically organize into a glowing neural map.

![Dark Mode](https://img.shields.io/badge/theme-deep%20void%20dark-0A0A0C) ![SQLite](https://img.shields.io/badge/storage-SQLite-00E5FF) ![Offline](https://img.shields.io/badge/works-100%25%20offline-B026FF) ![Docs](https://img.shields.io/badge/docs-Architecture-yellow)

> **📚 Fully Documented:** This project is heavily documented for maintainability. Please see [ARCHITECTURE.md](./ARCHITECTURE.md) for a deep dive into the system design, tech stack, and core algorithms.


---

## Quick Start (Windows)

### Option A: Double-click the exe
1. **Double-click `FluidCanvas.exe`**
2. Your browser opens automatically to `http://localhost:5000`
3. Start pasting content with `Ctrl+V`

> The exe includes Node.js built-in — no installation needed.
> Your data is saved in `data.db` in this folder.

### Option B: Use the batch file
If the exe doesn't work (antivirus may flag unsigned exes), use:
1. Install [Node.js](https://nodejs.org) (v18+)
2. Double-click `start.bat`

---

## Quick Start (Mac/Linux)

1. Install [Node.js](https://nodejs.org) (v18+)
2. Open terminal in this folder
3. Run: `chmod +x start.sh && ./start.sh`

---

## Chrome Extension (Capture from any webpage)

1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder inside this directory
5. Pin the Fluid Canvas icon in your toolbar

**How it works:**
- Click the extension icon on any page → choose **Bookmark** or **Full Text** → **Capture to Canvas**
- Right-click any page, text selection, link, or image → **Capture to Fluid Canvas**
- The extension talks to your local server at `localhost:5000`

---

## Using the Canvas

| Action | Shortcut |
|---|---|
| Paste anything | `Ctrl+V` |
| Search / Command palette | `Ctrl+K` |
| Pan canvas | Scroll or Shift+Drag |
| Zoom | Ctrl+Scroll |
| Select node | Click |
| Move node | Drag |
| Close inspector | `Esc` |

**Node types detected automatically:**
- 🔗 **Links** — URLs are recognized and tagged
- 📄 **PDFs** — File paths ending in `.pdf`
- 🖼️ **Images** — Image URLs
- 📝 **Notes** — Everything else

**Auto-features:**
- AI-style summary extraction for each node
- Automatic tag detection (AI, Backend, Frontend, DevOps, etc.)
- Smart connection mapping between related nodes
- Spiral auto-placement for new nodes

---

## Your Data

All data lives in `data.db` (SQLite) in this folder. It's a single file — easy to back up, move, or sync.

**To back up:** Copy `data.db` somewhere safe.
**To reset:** Delete `data.db` and restart.
**To move:** Copy this entire folder to another machine.

---

## Troubleshooting

**"Windows protected your PC" warning:**
Click "More info" → "Run anyway". The exe is unsigned but safe — it's just Node.js bundled with the app.

**Port 5000 already in use:**
Another app is using port 5000. Close it, or set a custom port:
```
set PORT=3000
FluidCanvas.exe
```

**Extension shows "Not Connected":**
Make sure the desktop app is running first (FluidCanvas.exe or start.bat).

---

Built with Express, React, SQLite, and Tailwind CSS.
