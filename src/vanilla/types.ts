import type { BridgeCommand, BridgeOutputLine, BridgeEngine } from '../core/index.js'
import type { BridgeSizeOptions, BridgeTheme, BridgeThemePreset } from '../core/theme.js'

export type { BridgeCommand, BridgeTheme }

export type BridgeVanillaSlots = {
  titlebar?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  controls?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  output?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  line?: (line: BridgeOutputLine, index: number, ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  inputbar?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
}

export type BridgeInstance = {
  engine: BridgeEngine
  element: HTMLElement
  open: () => void
  close: () => void
  minimize: () => void
  toggle: () => void
  toggleFullscreen: () => void
  destroy: () => void
}

export type BridgeVanillaSlotContext = {
  state: ReturnType<BridgeEngine['getState']>
  engine: BridgeEngine
  open: () => void
  close: () => void
  minimize: () => void
  toggle: () => void
  toggleFullscreen: () => void
  fullscreen: boolean
}

export type CreateBridgeOptions = BridgeSizeOptions & {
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
  mountTo?: Element
  hotkey?: string | null
  ariaLabel?: string
  slots?: BridgeVanillaSlots
  draggable?: boolean
  autoClose?: boolean
  overlay?: boolean
  autoFocus?: boolean
  minimizable?: boolean
  fullscreenable?: boolean
  onMinimize?: () => void
  onFullscreenChange?: (fullscreen: boolean) => void
}
