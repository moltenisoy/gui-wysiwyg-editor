"""
Editor utility functions
Converted from TypeScript editor-utils.ts
"""

import json
import time
import random
import string
from typing import Optional, Callable, List, Dict, Any
from lib.types import Point, CanvasObject, Animation, Keyframe, EasingType, Project


def generate_id() -> str:
    """Generate a unique ID for objects"""
    timestamp = int(time.time() * 1000)
    random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=9))
    return f"obj_{timestamp}_{random_str}"


def is_point_in_object(point: Point, obj: CanvasObject) -> bool:
    """Check if a point is inside an object"""
    return (point.x >= obj.x and 
            point.x <= obj.x + obj.width and 
            point.y >= obj.y and 
            point.y <= obj.y + obj.height)


def get_object_bounds(obj: CanvasObject) -> Dict[str, float]:
    """Get the bounding box of an object"""
    return {
        'left': obj.x,
        'top': obj.y,
        'right': obj.x + obj.width,
        'bottom': obj.y + obj.height,
    }


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamp a value between min and max"""
    return max(min_val, min(value, max_val))


def snap_to_grid(value: float, grid_size: int = 10) -> float:
    """Snap a value to the nearest grid point"""
    return round(value / grid_size) * grid_size


def get_easing_function(easing: EasingType) -> Callable[[float], float]:
    """Get the easing function for animations"""
    if easing == 'linear':
        return lambda t: t
    elif easing == 'ease_in':
        return lambda t: t * t
    elif easing == 'ease_out':
        return lambda t: t * (2 - t)
    elif easing == 'ease_in_out':
        return lambda t: 2 * t * t if t < 0.5 else -1 + (4 - 2 * t) * t
    else:
        return lambda t: t


def interpolate_keyframes(
    keyframes: List[Keyframe],
    time: float,
    easing: EasingType
) -> Optional[float]:
    """Interpolate between keyframes at a given time"""
    if not keyframes:
        return None
    if len(keyframes) == 1:
        return keyframes[0].value
    
    sorted_kf = sorted(keyframes, key=lambda k: k.time)
    
    if time <= sorted_kf[0].time:
        return sorted_kf[0].value
    if time >= sorted_kf[-1].time:
        return sorted_kf[-1].value
    
    for i in range(len(sorted_kf) - 1):
        current = sorted_kf[i]
        next_kf = sorted_kf[i + 1]
        
        if current.time <= time <= next_kf.time:
            duration = next_kf.time - current.time
            elapsed = time - current.time
            t = elapsed / duration if duration > 0 else 0
            eased_t = get_easing_function(easing)(t)
            return current.value + (next_kf.value - current.value) * eased_t
    
    return sorted_kf[-1].value


def apply_animation_to_object(
    obj: CanvasObject,
    animation: Animation,
    current_time: float
) -> CanvasObject:
    """Apply an animation to an object at a given time"""
    value = interpolate_keyframes(animation.keyframes, current_time, animation.easing)
    if value is None:
        return obj
    
    # Create a copy of the object
    updated = CanvasObject(**obj.__dict__)
    
    if animation.property == 'x':
        updated.x = value
    elif animation.property == 'y':
        updated.y = value
    elif animation.property == 'width':
        updated.width = value
    elif animation.property == 'height':
        updated.height = value
    elif animation.property == 'rotation':
        updated.rotation = value
    elif animation.property == 'opacity':
        updated.opacity = clamp(value, 0, 1)
    elif animation.property == 'scale':
        updated.width = obj.width * value
        updated.height = obj.height * value
    
    return updated


def export_to_json(project_dict: Dict[str, Any]) -> str:
    """Export project to JSON string"""
    return json.dumps(project_dict, indent=2)


def generate_batch_installer() -> str:
    """Generate Windows batch file for installing dependencies"""
    return """@echo off
REM Auto-generated installer for WYSIWYG Editor Python Version
REM This script installs all required Python dependencies

echo ========================================
echo WYSIWYG Editor - Dependency Installer
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo Python detected. Installing dependencies...
echo.

REM Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip

REM Install required packages
echo.
echo Installing required packages...
python -m pip install -r requirements.txt

echo.
echo ========================================
echo Installation complete!
echo ========================================
echo.
echo You can now run the editor with:
echo   python main_app.py
echo.
pause
"""


def generate_requirements_txt() -> str:
    """Generate requirements.txt for Python dependencies"""
    return """# Python WYSIWYG Editor Dependencies
# Install with: pip install -r requirements.txt

Pillow>=10.0.0
pygame>=2.5.0
"""


def file_to_base64(file_path: str) -> Optional[str]:
    """Convert a file to base64 encoded string"""
    try:
        import base64
        with open(file_path, 'rb') as f:
            return base64.b64encode(f.read()).decode('utf-8')
    except Exception as e:
        print(f"Error converting file to base64: {e}")
        return None
