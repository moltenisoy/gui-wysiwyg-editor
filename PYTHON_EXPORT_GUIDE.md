# Python Export Guide

This guide will help you use the Python code exported from Interface Studio.

## What Gets Exported

When you export to Python, you'll receive 4 files:

1. **generated_interface.py** - The main Python application
2. **interface_manifest.json** - Project data (for re-importing)
3. **install_dependencies.bat** - Automatic installer for Windows
4. **requirements.txt** - List of required Python packages

## Prerequisites

- **Python 3.8 or higher** - Download from [python.org](https://www.python.org/downloads/)
- Make sure to check "Add Python to PATH" during installation

## Installation Steps

### Option 1: Automatic Installation (Windows)

1. Double-click `install_dependencies.bat`
2. Wait for the installation to complete
3. Press any key when prompted

### Option 2: Manual Installation

Open a terminal/command prompt and run:

```bash
pip install -r requirements.txt
```

Or install packages individually:

```bash
pip install Pillow
```

## Running Your Interface

### Basic Run

```bash
python generated_interface.py
```

### If Images Don't Load

The generated code looks for images in an `assets/` folder. You need to:

1. Create an `assets` folder in the same directory as `generated_interface.py`
2. Place your image files there with the correct names (shown in the code comments)
3. Or modify the image paths in the Python code

**Example:**
```python
# The code will try to load:
img_path = "assets/obj_12345.png"
```

## Compiling to EXE (Windows)

To create a standalone executable that doesn't require Python:

### Step 1: Install PyInstaller

```bash
pip install pyinstaller
```

### Step 2: Create the EXE

**Basic (console application):**
```bash
pyinstaller generated_interface.py
```

**With window only (no console):**
```bash
pyinstaller --noconsole --onefile generated_interface.py
```

**With custom icon:**
```bash
pyinstaller --noconsole --onefile --icon=myicon.ico generated_interface.py
```

### Step 3: Find Your EXE

The executable will be in:
- `dist/generated_interface.exe` (single file)
- Or `dist/generated_interface/` (folder with dependencies)

### Step 4: Include Assets

If your interface uses images, you need to bundle them:

1. Copy your `assets` folder to the same location as the EXE
2. Or use PyInstaller's `--add-data` option:

```bash
pyinstaller --noconsole --onefile --add-data "assets;assets" generated_interface.py
```

## Troubleshooting

### Error: "No module named 'tkinter'"

Tkinter should be included with Python, but if missing:

**Windows:**
```bash
pip install tk
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install python3-tk
```

**macOS:**
Tkinter is included with Python from python.org

### Error: "No module named 'PIL'"

Install Pillow:
```bash
pip install Pillow
```

### Error: "JavaScript error occurred"

This means there's an issue with the generated code. **This should not happen with properly exported Python code.**

If you see this error:
1. Make sure you're running the `.py` file, not an HTML file
2. Re-export from Interface Studio
3. Check that the file starts with `# -*- coding: utf-8 -*-` and contains Python code

### Images Don't Load

1. Check the `assets/` folder exists
2. Verify image filenames match those in the code
3. Supported formats: PNG, GIF, JPG (requires Pillow)
4. Check file paths in the error messages

### EXE Doesn't Run

1. **Antivirus blocking:** PyInstaller EXEs sometimes trigger false positives
2. **Missing DLLs:** Run from command prompt to see error messages
3. **Assets missing:** Make sure the `assets` folder is next to the EXE

## Advanced: Editing the Generated Code

The generated Python code is fully editable. Key sections:

### Adding Custom Logic

```python
def _handle_obj_12345_left_click(self, event=None):
    """Handler for rectangle left_click event"""
    # Your custom code here
    print("Button clicked!")
    self.canvas.itemconfig(self.objects["obj_12345"], fill="#ff0000")
```

### Changing Window Size

```python
self.canvas = tk.Canvas(
    root, 
    width=1024,  # Change this
    height=768,  # And this
    bg="#ffffff",
    highlightthickness=0
)
```

### Adding New Objects Programmatically

```python
new_rect = self.canvas.create_rectangle(
    10, 10, 100, 100,
    fill="#00ff00",
    tags="my_rect"
)
self.objects["my_rect"] = new_rect
```

## Best Practices

1. **Test before compiling** - Always run the `.py` file first
2. **Keep assets organized** - Use the `assets/` folder structure
3. **Document changes** - If you edit the code, add comments
4. **Version control** - Keep the `.json` manifest for re-importing
5. **Icon files** - Use 256x256 PNG for best results, convert to ICO

## Need Help?

Common issues:
- Python not in PATH → Reinstall Python with "Add to PATH" checked
- Permission denied → Run as administrator or check antivirus
- Slow startup → Normal for PyInstaller EXEs on first run

For Interface Studio issues, check the main documentation.
