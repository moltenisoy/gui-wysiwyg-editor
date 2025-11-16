# 🎨 WYSIWYG Interface Editor

A powerful, visual interface design tool built with React and TypeScript. Create, edit, and export interactive UI prototypes with drag-and-drop ease.

## 🚀 Quick Start

### Web Version (React/TypeScript)
```bash
npm install
npm run dev
```

### Python Desktop Version
```bash
cd python-version
install_dependencies.bat
run_app.bat
```

### Compile to Windows EXE
```bash
compile_to_exe.bat
```

## 📦 What's Included?

### 1. **Web Application** (Main Branch)
- React + TypeScript + Vite
- Full WYSIWYG editor with drag-and-drop
- Multi-slide support
- Export to multiple formats
- Animation timeline
- Event system

### 2. **Python Desktop Version** (`python-version/`)
- Native tkinter GUI application
- Same core features as web version
- No browser required
- Lightweight and fast
- See [Python Version README](python-version/README.md)

### 3. **Windows EXE Compilation**
- Two compilation methods (Electron & NW.js)
- Automated build scripts
- NSIS installer generation
- See [COMPILATION_GUIDE.md](COMPILATION_GUIDE.md)

## 📚 Documentation

- **[COMPILATION_GUIDE.md](COMPILATION_GUIDE.md)** - Complete guide for Python version and EXE compilation
- **[python-version/README.md](python-version/README.md)** - Python version user guide
- **[python-version/IMPLEMENTATION_NOTES.md](python-version/IMPLEMENTATION_NOTES.md)** - Technical documentation
- **[PRD.md](PRD.md)** - Product requirements and feature specifications

## ✨ Features

- 🎯 **Visual Canvas Editor** - Drag-and-drop interface design
- 🎨 **Object Tools** - Rectangles, circles, text, images, and paths
- 🔧 **Properties Panel** - Fine-tune every aspect of your objects
- 📊 **Layers Management** - Professional z-index control
- 🎬 **Animation Timeline** - Create smooth animations
- ⚡ **Event System** - Add interactivity with mouse events
- 💾 **Save/Export** - JSON projects and code generation
- 🖥️ **Multi-Platform** - Web, Windows Desktop (Python), and Windows EXE

## 🛠️ Tech Stack

### Web Version
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Radix UI Components

### Python Version
- Python 3.8+
- tkinter
- Pillow (PIL)

## 🧹 Project Structure

```
gui-wysiwyg-editor/
├── src/                          # React/TypeScript source
│   ├── components/               # UI components
│   ├── lib/                      # Utilities and types
│   └── App.tsx                   # Main application
├── python-version/               # Python desktop version
│   ├── main_app.py              # Main application
│   ├── components/              # Python components
│   ├── lib/                     # Python utilities
│   └── README.md                # Python docs
├── compile_to_exe.bat           # Electron compilation
├── compile_to_exe_alternative.bat # NW.js compilation
├── COMPILATION_GUIDE.md         # Complete guide
└── README.md                    # This file
```

## 📄 License

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
