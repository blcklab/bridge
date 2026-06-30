import type { MutableRefObject, ReactNode } from 'react'
import type { BridgeCommand, BridgeOutputLine, BridgeState, BridgeEngine } from '../core/index.js'
import type { BridgeSizeOptions, BridgeTheme, BridgeThemePreset } from '../core/theme.js'

export type BridgeReactSlots = {
  titlebar?: (ctx: BridgeReactSlotContext) => ReactNode
  controls?: (ctx: BridgeReactSlotContext) => ReactNode
  output?: (ctx: BridgeReactSlotContext) => ReactNode
  line?: (line: BridgeOutputLine, index: number, ctx: BridgeReactSlotContext) => ReactNode
  inputbar?: (ctx: BridgeReactSlotContext) => ReactNode
}

export type BridgeReactSlotContext = {
  state: BridgeState
  engine: BridgeEngine
  close: () => void
  minimize: () => void
  toggleFullscreen: () => void
  fullscreen: boolean
}

export type BridgeProps = BridgeSizeOptions & {
  open?: boolean
  onClose?: () => void
  name?: string
  commands?: BridgeCommand[]
  colors?: string[]
  theme?: BridgeTheme
  themePreset?: BridgeThemePreset
  prompt?: string | ((cli: BridgeEngine) => string)
  welcome?: string | BridgeOutputLine | Array<string | BridgeOutputLine>
  showWelcome?: boolean
  maxHistory?: number
  maxOutput?: number
  ariaLabel?: string
  slots?: BridgeReactSlots
  engineRef?: MutableRefObject<BridgeEngine | null>
  draggable?: boolean
  autoClose?: boolean
  overlay?: boolean
  autoFocus?: boolean
  minimizable?: boolean
  fullscreenable?: boolean
  onMinimize?: () => void
  onFullscreenChange?: (fullscreen: boolean) => void
}
