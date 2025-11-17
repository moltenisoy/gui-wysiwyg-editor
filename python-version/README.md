# WYSIWYG Interface Editor - Python Version

This is a complete Python implementation of the WYSIWYG Interface Editor, converted from the original React/TypeScript application. The Python version uses tkinter for the GUI and provides full functionality for creating and editing visual interfaces.

## Features

- **Visual Canvas Editor**: Drag-and-drop canvas with tools for creating rectangles, circles, text, and images
- **Property Inspector**: Precise control over object attributes (position, size, rotation, opacity, colors, fonts)
- **Layer Management**: Professional layer panel showing all objects with z-index control
- **Multi-Slide Support**: Create and manage multiple slides/pages
- **Preview Mode**: Test interactions without edit UI interference
- **Project Save/Export**: Save projects as JSON and export to various formats
- **Event System**: Configure interactive behaviors for objects (coming in future updates)

## Requirements

- **Python 3.8 or higher**
- **Windows OS** (for .bat scripts)
- **Required Python packages**:
  - Pillow (for image handling)
  - tkinter (usually included with Python)

## Installation

### Option 1: Automated Installation (Recommended)

1. Open Command Prompt in this directory
2. Run the installer:
   ```batch
   install_dependencies.bat
   ```
3. Wait for the installation to complete

### Option 2: Manual Installation

1. Open Command Prompt in this directory
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

### Option 1: Using the Launcher Script

Double-click `run_app.bat` or run from Command Prompt:
```batch
run_app.bat
```

### Option 2: Direct Python Execution

```bash
python main_app.py
```

## Project Structure

```
python-version/
├── main_app.py                 # Main application entry point
├── requirements.txt            # Python dependencies
├── install_dependencies.bat    # Dependency installer
├── run_app.bat                 # Application launcher
├── README.md                   # This file
├── lib/
│   ├── types.py               # Type definitions
│   └── editor_utils.py        # Utility functions
├── components/
│   ├── canvas.py              # Canvas component
│   ├── toolbar.py             # Toolbar component
│   └── properties_panel.py    # Properties panel component
└── assets/                     # Asset storage directory
```

## Usage Guide

### Creating Objects

1. **Select a Tool**: Click on a tool button in the toolbar (Rectangle, Circle, Text, etc.)
2. **Draw on Canvas**: Click and drag on the canvas to create the object
3. **Edit Properties**: Select the object and use the Properties panel to adjust its properties

### Editing Objects

1. **Select Tool**: Make sure the "Select" tool is active
2. **Click Object**: Click on any object to select it
3. **Move**: Drag the object to move it
4. **Resize**: Drag the handles around the selected object to resize it
5. **Properties**: Use the Properties panel on the right to fine-tune properties

### Managing Layers

- The **Layers panel** (left side) shows all objects on the current slide
- Click on a layer to select that object
- Use the **↑ Up** and **↓ Down** buttons in the Properties panel to change z-index

### Working with Multiple Slides

- Use the **Slides panel** (left side) to manage slides
- Click **+ Add Slide** to create a new slide
- Click on a slide to switch to it

### Preview Mode

- Click the **Preview** button in the toolbar to enter preview mode
- In preview mode, you can test interactions (event handlers would work here)
- Click **Preview** again to return to edit mode

### Saving Your Work

1. Click the **Save** button in the toolbar
2. Choose a location and filename
3. The project will be saved as a JSON file

### Exporting

1. Click the **Export** button in the toolbar
2. Select an export format:
   - **Python (tkinter)**: Generates standalone Python code
   - **JavaScript/TypeScript**: Generates HTML Canvas code
   - **HTML**: Static HTML representation
   - **React**: React component code
3. Choose an export directory
4. For Python exports, you'll also get:
   - `install_dependencies.bat` - Installer for the generated app
   - `requirements.txt` - Python dependencies
   - `interface_manifest.json` - Project data

## Keyboard Shortcuts

(To be implemented in future versions)

## Known Limitations

- Animation timeline is not yet fully implemented
- Some advanced event types are in preview
- Path/pencil tool has basic functionality
- Undo/redo not yet implemented

## Troubleshooting

### Python Not Found

If you get "Python is not installed or not in PATH":
1. Download Python from https://www.python.org/
2. During installation, check "Add Python to PATH"
3. Restart your computer
4. Try running the installer again

### Import Errors

If you get module import errors:
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### tkinter Not Found

tkinter is usually included with Python. If it's missing:
- **Windows**: Reinstall Python with "tcl/tk and IDLE" checked
- **Linux**: `sudo apt-get install python3-tk`
- **macOS**: Usually included by default

### Image Display Issues

If images don't display:
1. Make sure Pillow is installed: `pip install Pillow`
2. Check that image files are in a supported format (PNG, JPEG, GIF)
3. Verify image file paths are correct

## Development

To extend or modify the Python version:

1. **Types**: See `lib/types.py` for all data structure definitions
2. **Utilities**: See `lib/editor_utils.py` for helper functions
3. **Components**: Individual UI components are in the `components/` directory
4. **Main App**: `main_app.py` contains the main application logic

## Converting from TypeScript/React

This Python version maintains feature parity with the TypeScript/React version:
- All core editing functionality is preserved
- Data structures are equivalent (using dataclasses)
- Export functionality generates the same output formats
- Project files are cross-compatible

## Future Enhancements

- [ ] Complete animation timeline implementation
- [ ] Full event system with all triggers and actions
- [ ] Undo/redo functionality
- [ ] Keyboard shortcuts
- [ ] Asset management panel
- [ ] More export formats
- [ ] Collaborative editing features

## License

Same license as the main project. See LICENSE file in the root directory.

## Support

For issues or questions:
1. Check this README for troubleshooting tips
2. Review the main project documentation
3. Check existing issues on GitHub
4. Create a new issue with detailed information

## Credits

Python version converted from the original TypeScript/React WYSIWYG Editor.
Maintains all original functionality while providing a native Python experience.
