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
- **Functionality**: Panel showing all properties of selected object (position, size, rotation, opacity, color, z-index)
- **Purpose**: Precise control over object attributes beyond visual manipulation
- **Trigger**: User selects object on canvas
- **Progression**: Click object → Inspector populates with properties → Edit values → Canvas updates immediately
- **Success criteria**: All properties editable, changes sync bidirectionally with canvas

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
- **Functionality**: Import and organize images and audio files for use in the project
- **Purpose**: Add visual and audio content beyond basic shapes, enable sound effects and music in interactions
- **Trigger**: User clicks "Import Asset" button
- **Progression**: Click import → Select image/audio file → Asset appears in library with appropriate icon → Drag image to canvas OR reference audio in event triggers → Asset used in project
- **Success criteria**: Images and audio files load correctly, assets organized in panel with visual distinction, can reuse assets, audio plays when triggered by events

### Preview Mode
- **Functionality**: Toggle between edit and preview modes
- **Purpose**: Test interactions and animations without edit UI interference
- **Trigger**: User clicks "Preview" toggle
- **Progression**: Click preview → Edit UI hides → Interactions become active → Test behaviors → Return to edit
- **Success criteria**: Clean preview without edit artifacts, all interactions work, easy toggle back

### Project Save/Export
- **Functionality**: Save project as JSON, export interface definition for integration
- **Purpose**: Persist work and enable integration with other systems
- **Trigger**: User clicks Save or Export buttons
- **Progression**: Click save → JSON generated → Download file → Later reload → Project restores exactly
- **Success criteria**: Full fidelity round-trip, exported format is readable and documented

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
