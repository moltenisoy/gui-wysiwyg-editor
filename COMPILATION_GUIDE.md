# WYSIWYG Editor - Compilation and Python Version Guide

This guide explains how to use both the Python version of the application and how to compile the main React/TypeScript application to a Windows executable.

## Table of Contents

1. [Python Version](#python-version)
2. [Compiling to Windows EXE](#compiling-to-windows-exe)
3. [Troubleshooting](#troubleshooting)

---

## Python Version

### Overview

The `python-version/` folder contains a complete, functional Python implementation of the WYSIWYG Interface Editor. It uses **tkinter** for the GUI and provides the same core functionality as the React version.

### Features

- ✅ **Visual Canvas Editor** - Drag-and-drop interface with object creation and manipulation
- ✅ **Toolbar** - All tools available (Select, Rectangle, Circle, Text, Image, Pencil)
- ✅ **Properties Panel** - Edit object properties (position, size, colors, fonts, etc.)
- ✅ **Layers Panel** - Manage object z-index and visibility
- ✅ **Multi-Slide Support** - Create and manage multiple slides
- ✅ **Save/Load Projects** - Export/import projects as JSON
- ✅ **Export Functionality** - Export to Python, JavaScript, TypeScript, HTML, React
- ✅ **Preview Mode** - Test interactions in preview mode

### Requirements

- **Python 3.8 or higher**
- **Windows OS** (for .bat scripts, but can be adapted for Linux/Mac)
- **Required packages**:
  - Pillow (for image handling)
  - tkinter (usually included with Python)

### Installation Steps

#### Windows

1. **Navigate to the Python version folder**:
   ```cmd
   cd python-version
   ```

2. **Run the installer**:
   ```cmd
   install_dependencies.bat
   ```
   
   This will:
   - Check if Python is installed
   - Upgrade pip
   - Install required packages from `requirements.txt`

#### Manual Installation (All platforms)

```bash
cd python-version
pip install -r requirements.txt
```

### Running the Application

#### Windows

**Option 1: Using the launcher script**
```cmd
run_app.bat
```

**Option 2: Direct execution**
```cmd
python main_app.py
```

#### Linux/Mac

```bash
python3 main_app.py
```

### File Structure

```
python-version/
├── main_app.py                 # Main application entry point
├── requirements.txt            # Python dependencies
├── install_dependencies.bat    # Automated installer (Windows)
├── run_app.bat                 # App launcher (Windows)
├── README.md                   # Detailed documentation
├── lib/
│   ├── __init__.py
│   ├── types.py               # Type definitions
│   └── editor_utils.py        # Utility functions
├── components/
│   ├── __init__.py
│   ├── canvas.py              # Canvas component
│   ├── toolbar.py             # Toolbar component
│   └── properties_panel.py    # Properties panel component
└── assets/                     # Asset storage directory
```

### Usage

1. **Creating Objects**:
   - Click a tool (Rectangle, Circle, Text) in the toolbar
   - Click and drag on the canvas to create the object

2. **Editing Objects**:
   - Select the "Select" tool
   - Click on an object to select it
   - Use the Properties panel to edit properties
   - Drag to move, drag handles to resize

3. **Managing Layers**:
   - View all objects in the Layers panel (left side)
   - Click on a layer to select that object
   - Use ↑ Up and ↓ Down buttons to change z-index

4. **Working with Slides**:
   - View slides in the Slides panel (left side)
   - Click "+ Add Slide" to create a new slide
   - Click a slide to switch to it

5. **Saving and Exporting**:
   - Click "Save" to save your project as JSON
   - Click "Export" to export to various formats
   - Choose your desired export format in the dialog

---

## Compiling to Windows EXE

This section explains how to compile the **main React/TypeScript application** to a Windows executable.

### Overview

We provide two compilation scripts:
1. **compile_to_exe.bat** - Uses Electron (recommended)
2. **compile_to_exe_alternative.bat** - Uses NW.js (alternative)

### Requirements

- **Node.js 18 or higher**
- **npm** (comes with Node.js)
- **Windows OS**
- **Sufficient disk space** (~500MB for dependencies and build)

### Method 1: Using Electron (Recommended)

#### Steps

1. **Open Command Prompt** in the repository root

2. **Run the compilation script**:
   ```cmd
   compile_to_exe.bat
   ```

3. **What the script does**:
   - Checks if Node.js is installed
   - Installs project dependencies (if not already installed)
   - Installs Electron and electron-builder
   - Creates an Electron main process file (`electron-main.js`)
   - Updates `package.json` with build configuration
   - Builds the React application (`npm run build`)
   - Packages the app for Windows using electron-builder

4. **Output**:
   - The executable will be in the `dist-electron/` folder
   - You'll find:
     - **WYSIWYG Editor Setup.exe** - Windows installer
     - **win-unpacked/** - Unpacked application folder

#### Electron Configuration

The script automatically configures:
- **App ID**: `com.wysiwyg.editor`
- **Product Name**: `WYSIWYG Editor`
- **Window Size**: 1400x900 pixels
- **Target**: NSIS installer (Windows)

### Method 2: Using NW.js (Alternative)

#### Steps

1. **Open Command Prompt** in the repository root

2. **Run the alternative compilation script**:
   ```cmd
   compile_to_exe_alternative.bat
   ```

3. **What the script does**:
   - Checks if Node.js is installed
   - Installs project dependencies
   - Installs nwjs-builder-phoenix
   - Builds the React application
   - Creates NW.js configuration
   - Packages the app using nwjs-builder

4. **Output**:
   - The executable will be in the `dist-nwjs/` folder

### Manual Compilation (Advanced)

If you prefer to compile manually:

#### Using Electron

```bash
# Install dependencies
npm install

# Install Electron tools
npm install --save-dev electron electron-builder

# Build the React app
npm run build

# Create electron-main.js (see compile_to_exe.bat for content)

# Update package.json with build configuration

# Run electron-builder
npx electron-builder --win --x64
```

#### Using NW.js

```bash
# Install dependencies
npm install

# Install NW.js builder
npm install --save-dev nwjs-builder-phoenix

# Build the React app
npm run build

# Create package.json in dist folder

# Run nwjs-builder
npx nwbuild --mode=build --platform=win --arch=x64 --outDir=dist-nwjs dist
```

### Distribution

After compilation, you can distribute:

**Electron**:
- **WYSIWYG Editor Setup.exe** - Users run this to install
- Or distribute the entire **win-unpacked/** folder as a portable version

**NW.js**:
- The contents of **dist-nwjs/** folder
- Users can run the .exe directly

---

## Troubleshooting

### Python Version Issues

#### "Python is not installed or not in PATH"

**Solution**:
1. Download Python from https://www.python.org/
2. During installation, check "Add Python to PATH"
3. Restart your computer
4. Try again

#### "ModuleNotFoundError: No module named 'tkinter'"

**Solution**:
- **Windows**: Reinstall Python with "tcl/tk and IDLE" checked
- **Linux**: `sudo apt-get install python3-tk`
- **macOS**: tkinter is usually included by default

#### "ModuleNotFoundError: No module named 'PIL'"

**Solution**:
```bash
pip install Pillow
```

#### Images don't display in Python version

**Solution**:
1. Ensure Pillow is installed: `pip install Pillow`
2. Check image file format (PNG, JPEG, GIF supported)
3. Verify image file paths are correct
4. Try re-importing the image

### Compilation Issues

#### "Node.js is not installed or not in PATH"

**Solution**:
1. Download Node.js from https://nodejs.org/
2. Install Node.js (LTS version recommended)
3. Restart your computer
4. Try again

#### "npm ERR! Cannot find module"

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install
```

#### "Build failed" error

**Solution**:
1. Make sure you have enough disk space (at least 1GB free)
2. Close other applications to free up memory
3. Try building manually:
   ```bash
   npm run build
   ```
4. Check the error messages for specific issues

#### Electron packaging fails

**Solution**:
1. Make sure electron and electron-builder are installed:
   ```bash
   npm install --save-dev electron electron-builder
   ```
2. Check that the build completed successfully first
3. Try packaging manually:
   ```bash
   npx electron-builder --win --x64
   ```

#### "EPERM: operation not permitted" error

**Solution**:
- Close all instances of the app
- Disable antivirus temporarily
- Run Command Prompt as Administrator
- Try again

### General Issues

#### Slow compilation/installation

**Cause**: Large dependency downloads

**Solution**:
- Be patient, first-time installations can take 5-10 minutes
- Ensure stable internet connection
- Consider using a wired connection instead of Wi-Fi

#### Antivirus blocking execution

**Cause**: Overzealous antivirus software

**Solution**:
- Add exception for the project folder
- Temporarily disable real-time protection during compilation
- Re-enable antivirus after compilation completes

---

## Additional Resources

- **Python Version README**: See `python-version/README.md` for detailed Python version documentation
- **Main Project README**: See `README.md` in the root for overall project information
- **TypeScript Documentation**: See source files for inline documentation

## Support

For issues or questions:
1. Check this guide for solutions
2. Review error messages carefully
3. Check existing GitHub issues
4. Create a new issue with:
   - Your OS version
   - Python/Node.js version
   - Complete error message
   - Steps you've already tried

---

## Summary

**Python Version**:
- Located in `python-version/` folder
- Run `install_dependencies.bat` to install
- Run `run_app.bat` to launch
- Full-featured tkinter GUI application

**Windows Executable**:
- Run `compile_to_exe.bat` for Electron compilation
- Run `compile_to_exe_alternative.bat` for NW.js compilation
- Output in `dist-electron/` or `dist-nwjs/`
- Distributable Windows application

Both methods provide fully functional versions of the WYSIWYG Interface Editor for Windows users!
