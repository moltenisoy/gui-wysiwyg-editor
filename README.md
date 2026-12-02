# 🎨 WYSIWYG Interface Editor

A visual interface design tool built with React + TypeScript (web) and a native Python/tkinter desktop version. Create, edit, animate and export interactive UI prototypes with drag-and-drop ease.

## 🚀 Quick Start

### Web version (React/TypeScript + Vite)

Prerequisites: Node.js 18+ and npm.

```bash
npm install
npm run dev          # start dev server
npm run build        # type-check + production build
npm run lint         # eslint
npm run preview      # preview production build
```

### Python desktop version

Prerequisites: Python 3.8+.

```bash
cd python-version
pip install -r requirements.txt
python main_app.py   # or run_app.bat on Windows
```

### Compile to a Windows EXE

See [COMPILATION_GUIDE.md](COMPILATION_GUIDE.md) for the Electron and NW.js methods plus NSIS installer generation.

```bat
compile_to_exe.bat
```

## 📦 What's Included

1. **Web application** (`src/`) — React 19, TypeScript, Vite, Tailwind CSS, Radix UI. Full WYSIWYG editor: drag-and-drop canvas, multi-slide support, animation timeline, event system, JSON/code export.
2. **Python desktop version** (`python-version/`) — tkinter GUI mirroring the web editor; runs without a browser. See [python-version/README.md](python-version/README.md).
3. **Windows EXE compilation** — automated build scripts for Electron/NW.js. See [COMPILATION_GUIDE.md](COMPILATION_GUIDE.md).

## ✨ Features

- 🎯 **Visual canvas editor** — drag-and-drop interface design
- 🎨 **Object tools** — rectangles, circles, text, images, paths, pencil
- 🔧 **Properties panel** — fine-tune every aspect of an object
- 📊 **Layers management** — professional z-index control
- 🎬 **Animation timeline** — smooth animations and transitions
- ⚡ **Event system** — add interactivity with mouse events
- 💾 **Save/export** — JSON projects and generated code
- 🖥️ **Multi-platform** — web, Windows desktop (Python), Windows EXE

## 🛠️ Tech Stack

### Web

- React 19, TypeScript ~5.7, Vite 6
- Tailwind CSS 4, Radix UI, Framer Motion
- Zod, React Hook Form, Recharts, Three.js

### Python

- Python 3.8+, tkinter, Pillow

## 🧹 Project Structure

```
gui-wysiwyg-editor/
├── src/                       # React/TypeScript source
│   ├── components/            # UI components (canvas, panels, toolbar)
│   ├── components/ui/         # Radix/shadcn-style UI primitives
│   ├── hooks/                 # React hooks
│   ├── lib/                   # Utilities and shared types
│   └── styles/                # Global styles
├── python-version/            # Python desktop version
│   ├── main_app.py            # Application entry point
│   ├── components/            # canvas, toolbar, properties panel
│   └── lib/                   # types and editor utilities
├── .github/                   # CI / dependabot config
├── compile_to_exe.bat         # Electron compilation
├── compile_to_exe_alternative.bat  # NW.js compilation
├── COMPILATION_GUIDE.md
├── PRD.md
└── README.md
```

## 📚 Documentation

- [COMPILATION_GUIDE.md](COMPILATION_GUIDE.md) — Python version and EXE compilation
- [python-version/README.md](python-version/README.md) — Python version user guide
- [python-version/IMPLEMENTATION_NOTES.md](python-version/IMPLEMENTATION_NOTES.md) — technical notes
- [PRD.md](PRD.md) — product requirements and feature specs
- [PYTHON_EXPORT_GUIDE.md](PYTHON_EXPORT_GUIDE.md) — exporting Python apps

## 🔧 Troubleshooting

- **`Cannot find module '@github/spark/...'`** — these come from the GitHub Spark runtime; run inside the Spark environment or install the Spark SDK.
- **Python `IndentationError`** — ensure `main_app.py` is unchanged; run `python -m py_compile python-version/main_app.py`.
- **Missing Node deps** — run `npm install` (avoid on locked-down networks; use the provided `package-lock.json`).

## 📄 License

The Spark Template files and resources from GitHub are licensed under the MIT license, Copyright GitHub, Inc.