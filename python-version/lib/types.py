"""
Type definitions for the WYSIWYG Editor
Converted from TypeScript types.ts
"""

from typing import List, Dict, Any, Optional, Literal
from dataclasses import dataclass, field
from enum import Enum


# Type aliases
ObjectType = Literal['rectangle', 'circle', 'text', 'image', 'path']
EventType = Literal[
    'left_click', 'double_left_click', 'left_hold',
    'right_click', 'double_right_click', 'right_hold',
    'middle_click', 'double_middle_click', 'middle_hold',
    'hover_enter', 'hover_exit',
    'mouse_wheel_up', 'mouse_wheel_down'
]
ActionType = Literal[
    'goto_slide', 'play_animation', 'toggle_visibility',
    'change_color', 'play_sound', 'run_script', 'execute_file',
    'change_opacity', 'move_to_position', 'scale_object',
    'rotate_object', 'show_message', 'call_callback',
    'open_program', 'volume_up', 'volume_down',
    'close_all_windows', 'minimize_all_windows',
    'stop_audio', 'play_background_music', 'stop_background_music'
]
EasingType = Literal['linear', 'ease_in', 'ease_out', 'ease_in_out']
AnimatableProperty = Literal['x', 'y', 'width', 'height', 'rotation', 'opacity', 'scale']
ExportLanguage = Literal['python', 'javascript', 'typescript', 'html', 'react']
ToolType = Literal['select', 'rectangle', 'circle', 'text', 'image', 'pencil']


@dataclass
class Point:
    """Represents a 2D point"""
    x: float
    y: float


@dataclass
class Shadow:
    """Shadow properties for objects"""
    enabled: bool = False
    color: str = '#000000'
    blur: int = 5
    offsetX: int = 0
    offsetY: int = 0


@dataclass
class EventMapping:
    """Maps an event to an action"""
    id: str
    event: EventType
    action: ActionType
    params: Optional[Dict[str, Any]] = None


@dataclass
class CanvasObject:
    """Represents an object on the canvas"""
    id: str
    type: ObjectType
    x: float
    y: float
    width: float
    height: float
    rotation: float = 0
    rotationX: float = 0
    rotationY: float = 0
    rotationZ: float = 0
    opacity: float = 1.0
    zIndex: int = 0
    fill: Optional[str] = None
    stroke: Optional[str] = None
    strokeWidth: int = 0
    text: Optional[str] = None
    fontSize: int = 16
    fontFamily: str = 'Inter'
    fontWeight: str = 'normal'
    textAlign: str = 'left'
    imageUrl: Optional[str] = None
    path: Optional[List[Point]] = None
    visible: bool = True
    events: List[EventMapping] = field(default_factory=list)
    shadow: Optional[Shadow] = None
    isAnimatedGif: bool = False


@dataclass
class Keyframe:
    """Represents a keyframe in an animation"""
    id: str
    time: float
    property: AnimatableProperty
    value: float


@dataclass
class Animation:
    """Represents an animation"""
    id: str
    objectId: str
    property: AnimatableProperty
    keyframes: List[Keyframe]
    easing: EasingType
    duration: float
    startTime: float


@dataclass
class Slide:
    """Represents a slide/page in the project"""
    id: str
    name: str
    objects: List[CanvasObject]
    animations: List[Animation]
    background: str = '#ffffff'


@dataclass
class Asset:
    """Represents a project asset (image, audio, video, or gif)"""
    id: str
    name: str
    type: Literal['image', 'audio', 'video', 'gif']
    url: str
    dataUrl: Optional[str] = None


@dataclass
class Project:
    """Represents the entire project"""
    id: str
    name: str
    slides: List[Slide]
    assets: List[Asset]
    currentSlideId: str
    canvasWidth: int = 800
    canvasHeight: int = 600
    darkMode: bool = False
    backgroundMusic: Optional[str] = None
    backgroundMusicAssetId: Optional[str] = None


@dataclass
class EditorState:
    """Represents the state of the editor"""
    tool: ToolType = 'select'
    selectedObjectId: Optional[str] = None
    isPreviewMode: bool = False
    zoom: float = 1.0
    panX: float = 0
    panY: float = 0
    isPlaying: bool = False
    currentTime: float = 0
