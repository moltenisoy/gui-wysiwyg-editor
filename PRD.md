# Planning Guide

A web-based WYSIWYG interface editor that enables users to visually design interactive UI prototypes with drag-and-drop editing, animations, event triggers, and export capabilities.

**Experience Qualities**: 
1. **Professional** - Feels like industry-standard design tools with precision controls and familiar patterns
2. **Immediate** - Changes reflect instantly in the canvas with smooth animations and responsive interactions
3. **Empowering** - Complex functionality made accessible through intuitive visual tools and clear hierarchies

**Complexity Level**: Complex Application (advanced functionality, accounts)
  - Multi-panel editor with canvas, timeline, properties, layers, and asset management requiring sophisticated state coordination and real-time updates

## Essential Features

### Visual Canvas Editor
- **Functionality**: Drag-and-drop canvas with measurement rulers on top and left edges, coordinate display, and tools for creating/manipulating UI elements (rectangles, circles, text, images, free-form paths)
- **Purpose**: Primary workspace where users compose their interface visually with precision measurement tools
- **Trigger**: User clicks tools in toolbar and draws/places objects on canvas
- **Progression**: Select tool → Click/drag on canvas → Object appears → Rulers show exact measurements → Coordinate indicator updates → Select object → Drag handles to resize → Position with precision using ruler guides and coordinate feedback
- **Success criteria**: Objects render correctly, rulers display accurate pixel measurements at 10px intervals, coordinate display updates in real-time, handles respond to mouse, transformations apply smoothly

### Property Inspector
- **Functionality**: Panel showing all properties of selected object (position, size, rotation on all axes, opacity, color, z-index, shadows with blur/offset/color controls, font family/weight/size for text)
- **Purpose**: Precise control over object attributes beyond visual manipulation, including advanced styling like drop shadows and 3D rotation
- **Trigger**: User selects object on canvas
- **Progression**: Click object → Inspector populates with properties → Edit values → Enable shadow toggle → Adjust shadow parameters → Rotate object on X/Y/Z axes → For text: change font, weight, color → Canvas updates immediately with all transformations and effects
- **Success criteria**: All properties editable, changes sync bidirectionally with canvas, shadows render correctly with proper blur and offset, 3D rotations apply with CSS transforms, font controls work for text objects

### Layer Management System
- **Functionality**: Dedicated layers panel showing all objects in z-index order with visibility toggles, plus right-click context menu on each object for layer operations (bring to front, send to back, bring forward, send backward, duplicate, delete)
- **Purpose**: Professional layer management like design tools (Figma, Photoshop) for organizing complex interfaces
- **Trigger**: Objects appear in layers panel automatically; right-click any object for context menu
- **Progression**: Add objects → They appear in layers list sorted by z-index → Click to select → Toggle visibility icon → Right-click object → Context menu appears → Choose layer action (bring forward, send to back, duplicate, etc.) → Object z-index updates → Layers reorder automatically
- **Success criteria**: Layers panel shows real-time hierarchy, visibility toggle works, context menu appears on right-click with all options functional, layer operations update z-index correctly, duplicate creates exact copy with offset position

### Multi-Slide Management
- **Functionality**: Create, duplicate, delete, and navigate between multiple slides/pages
- **Purpose**: Build multi-screen interfaces with slide transitions
- **Trigger**: User clicks slide management controls
- **Progression**: Click "New Slide" → Slide appears in list → Switch between slides → Add objects to each → Configure transitions
- **Success criteria**: Slides persist independently, navigation works, can preview slide order

### Animation Timeline
- **Functionality**: Timeline editor for creating keyframe animations on object properties
- **Purpose**: Add motion and transitions to make interfaces dynamic
- **Trigger**: User selects object and opens timeline panel
- **Progression**: Select object → Choose property to animate → Set keyframes at time points → Configure easing → Play preview
- **Success criteria**: Animations play smoothly, multiple animations can run simultaneously, timeline scrubbing works

### Event/Trigger System
- **Functionality**: Comprehensive interactive behavior assignment with full mouse button support (left/right/middle clicks, double-clicks, hold events), hover states, and mouse wheel interactions - mapped to rich actions like color changes, position transforms, sound playback, script execution, and navigation
- **Purpose**: Create fully interactive prototypes with sophisticated event handling and visual feedback
- **Trigger**: User opens events panel for selected object
- **Progression**: Select object → Choose trigger event (e.g., right-click hold, wheel up, hover enter) → Select action type (e.g., change color, play sound, rotate) → Configure action parameters (color picker, position coords, audio file, script code) → Add trigger to object → Test in preview mode with full event detection
- **Success criteria**: All 13 event types work correctly (left/right/middle clicks + doubles + holds, hover enter/exit, wheel up/down), all 12 action types execute properly, parameters persist and apply, visual feedback shows trigger/action relationships clearly, intuitive UI with icons and categorization

### Asset Management
- **Functionality**: Import and organize images (including animated GIFs with loop support) and audio files for use in the project
- **Purpose**: Add visual and audio content beyond basic shapes, enable animated content and sound effects in interactions
- **Trigger**: User clicks "Import Asset" button
- **Progression**: Click import → Select image/GIF/audio file → Asset appears in library with appropriate icon and "Animated GIF" badge if applicable → Drag image/GIF to canvas → GIF plays in loop automatically → OR reference audio in event triggers → Asset used in project
- **Success criteria**: Images, animated GIFs, and audio files load correctly, GIFs animate with native loop behavior, assets organized in panel with visual distinction, can reuse assets, audio plays when triggered by events

### Preview Mode
- **Functionality**: Toggle between edit and preview modes
- **Purpose**: Test interactions and animations without edit UI interference
- **Trigger**: User clicks "Preview" toggle
- **Progression**: Click preview → Edit UI hides → Interactions become active → Test behaviors → Return to edit
- **Success criteria**: Clean preview without edit artifacts, all interactions work, easy toggle back

### Project Save/Export
- **Functionality**: Save project as JSON, export complete Python/tkinter interface with proper structure, imports, event handlers, and automatic dependency installer (.bat file) plus requirements.txt
- **Purpose**: Persist work and enable integration with other systems, generate production-ready Python code with one-click installer for dependencies
- **Trigger**: User clicks Save or Export buttons
- **Progression**: Click save → JSON generated → Download file → Later reload → Project restores exactly | Click export → Python file generated with full class structure, object creation, event bindings, and handler methods → Batch installer (.bat) file created that checks Python, upgrades pip, installs Pillow and tkinter → requirements.txt generated → All files download → User runs .bat to install dependencies → Runs generated Python file → Interface appears exactly as designed
- **Success criteria**: Full fidelity round-trip for JSON, exported Python code has correct imports (tkinter, PIL, etc.), class structure with GeneratedInterface class, _create_objects() renders all shapes/text/images with correct properties, _bind_events() maps all event triggers, event handler methods execute actions, batch installer runs without errors and installs all required packages, generated interface matches editor preview

## Edge Case Handling
- **Empty state** - Show helpful prompts when no objects exist, guide new users
- **Large projects** - Virtualize timeline and layer list for 100+ objects
- **Invalid properties** - Validate numeric inputs, clamp to reasonable ranges
- **Missing assets** - Handle missing image references gracefully with placeholder
- **Overlapping objects** - Clear selection priority (topmost first) and visual feedback
- **Undo errors** - Not implemented in MVP, document as future enhancement

## Design Direction
The design should feel professional and precise like Figma or Adobe XD, with a clean, tool-focused interface that gets out of the way. Minimal aesthetic with dark accents on light background emphasizes the canvas content. Dense information display balanced with clear visual hierarchy.

## Color Selection
Custom palette designed for professional design tools

- **Primary Color**: Deep Blue (#2563eb / oklch(0.55 0.22 264)) - Communicates trust and precision, used for primary actions and selected states
- **Secondary Colors**: Slate grays (oklch(0.95 0 0) to oklch(0.15 0 0)) for UI chrome and hierarchy
- **Accent Color**: Vibrant Cyan (#06b6d4 / oklch(0.70 0.14 200)) - Highlights active tools and important interactions
- **Foreground/Background Pairings**: 
  - Background (White oklch(1 0 0)): Dark slate text (oklch(0.15 0 0)) - Ratio 15.8:1 ✓
  - Card (Light gray oklch(0.98 0 0)): Dark slate text (oklch(0.15 0 0)) - Ratio 14.9:1 ✓
  - Primary (Deep Blue oklch(0.55 0.22 264)): White text (oklch(1 0 0)) - Ratio 7.2:1 ✓
  - Accent (Cyan oklch(0.70 0.14 200)): Dark text (oklch(0.15 0 0)) - Ratio 8.4:1 ✓
  - Muted (Gray oklch(0.96 0 0)): Muted foreground (oklch(0.45 0 0)) - Ratio 6.8:1 ✓

## Font Selection
Clean, geometric sans-serif that projects precision and modernity - Inter for UI chrome (excellent at small sizes) and Fira Code for any code exports.

- **Typographic Hierarchy**: 
  - H1 (Panel Titles): Inter Semibold/14px/tight tracking
  - H2 (Section Headers): Inter Medium/12px/normal tracking
  - Body (Properties): Inter Regular/13px/relaxed line-height
  - Labels (Small text): Inter Medium/11px/wide tracking uppercase
  - Canvas Text: System default for WYSIWYG accuracy
  - Code Output: Fira Code Regular/13px/monospace

## Animations
Animations should be purposeful and quick - reinforcing tool selection, object manipulation, and state changes without slowing workflow. Mostly micro-interactions under 200ms.

- **Purposeful Meaning**: Quick scale/color feedback on button press, smooth panel slides, subtle highlights on hover communicate tool states
- **Hierarchy of Movement**: Canvas transformations (pan/zoom) are instant, object animations respect timeline settings, UI chrome uses consistent 150ms ease-out

## Component Selection
- **Components**: 
  - Tabs (slide navigation and panel switching)
  - Button (toolbar tools with icon-only variants)
  - Input (numeric fields with validation for properties)
  - ScrollArea (timeline, layers, assets)
  - Separator (panel dividers)
  - Label (property labels)
  - Select (dropdown for event types, easing functions)
  - Dialog (export/import confirmations)
  - Slider (opacity, rotation values)
  - Card (asset thumbnails, slide previews)
- **Customizations**: 
  - Custom canvas component with HTML5 Canvas/SVG for rendering
  - Custom timeline scrubber with keyframe markers
  - Custom transform handles for selected objects
  - Color picker component (not in shadcn, build custom)
- **States**: 
  - Tool buttons show selected state with background fill
  - Canvas objects show blue selection outline with 8 resize handles
  - Timeline keyframes darken on hover, enlarge on select
  - Property inputs show focus ring and validate on blur
- **Icon Selection**: 
  - Phosphor icons throughout - Cursor (select), Square/Circle/TextT (shapes), PencilLine (draw), Image (assets), Play/Pause (timeline), Eye (preview), FloppyDisk (save), Export (export)
- **Spacing**: 
  - Toolbar: p-2 gap-1 (tight, icon-dense)
  - Panels: p-4 gap-3 (comfortable for properties)
  - Canvas: Full bleed with 16px internal padding
  - Inspector: gap-2 for form fields, gap-4 between sections
- **Mobile**: 
  - Not optimized for mobile - show notice that desktop required
  - Minimum viewport 1280px recommended
  - Panels can collapse to icons on smaller screens (future enhancement)
