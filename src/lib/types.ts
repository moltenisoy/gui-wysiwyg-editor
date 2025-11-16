export type ObjectType = 'rectangle' | 'circle' | 'text' | 'image' | 'path'

export type EventType = 
  | 'left_click' 
  | 'double_left_click' 
  | 'left_hold'
  | 'right_click' 
  | 'double_right_click'
  | 'right_hold'
  | 'middle_click'
  | 'double_middle_click'
  | 'middle_hold'
  | 'hover_enter' 
  | 'hover_exit'
  | 'mouse_wheel_up'
  | 'mouse_wheel_down'

export type ActionType = 
  | 'goto_slide' 
  | 'play_animation' 
  | 'toggle_visibility'
  | 'change_color'
  | 'play_sound'
  | 'run_script'
  | 'change_opacity'
  | 'move_to_position'
  | 'scale_object'
  | 'rotate_object'
  | 'show_message'
  | 'call_callback'

export type EasingType = 'linear' | 'ease_in' | 'ease_out' | 'ease_in_out'

export type AnimatableProperty = 'x' | 'y' | 'width' | 'height' | 'rotation' | 'opacity' | 'scale'

export interface Point {
  x: number
  y: number
}

export interface CanvasObject {
  id: string
  type: ObjectType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  rotationX?: number
  rotationY?: number
  rotationZ?: number
  opacity: number
  zIndex: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  text?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  textAlign?: string
  imageUrl?: string
  path?: Point[]
  visible: boolean
  events: EventMapping[]
  shadow?: {
    enabled: boolean
    color: string
    blur: number
    offsetX: number
    offsetY: number
  }
  isAnimatedGif?: boolean
}

export interface EventMapping {
  id: string
  event: EventType
  action: ActionType
  params?: Record<string, unknown>
}

export interface Keyframe {
  id: string
  time: number
  property: AnimatableProperty
  value: number
}

export interface Animation {
  id: string
  objectId: string
  property: AnimatableProperty
  keyframes: Keyframe[]
  easing: EasingType
  duration: number
  startTime: number
}

export interface Slide {
  id: string
  name: string
  objects: CanvasObject[]
  animations: Animation[]
  background: string
}

export interface Asset {
  id: string
  name: string
  type: 'image' | 'audio'
  url: string
  dataUrl?: string
}

export type ExportLanguage = 'python' | 'javascript' | 'typescript' | 'html' | 'react'

export interface Project {
  id: string
  name: string
  slides: Slide[]
  assets: Asset[]
  currentSlideId: string
  canvasWidth: number
  canvasHeight: number
}

export type ToolType = 'select' | 'rectangle' | 'circle' | 'text' | 'image' | 'pencil'

export interface EditorState {
  tool: ToolType
  selectedObjectId: string | null
  isPreviewMode: boolean
  zoom: number
  panX: number
  panY: number
  isPlaying: boolean
  currentTime: number
}
