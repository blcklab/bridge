import type { PropType } from 'vue'
import type { BridgeCommand, BridgeEngine, BridgeOutputLine } from '../core/index.js'
import type { BridgePosition, BridgeTheme, BridgeThemePreset } from '../core/theme.js'

export type BridgeProps = {
  open?: boolean
  name?: string
  commands?: BridgeCommand[]
  colors?: string[]
  theme?: BridgeTheme
  themePreset?: BridgeThemePreset
  width?: string
  zIndex?: string | number
  caretColor?: string
  transparency?: string | number
  position?: BridgePosition
  autoClose?: boolean
  overlay?: boolean
  autoFocus?: boolean
  minimizable?: boolean
  fullscreenable?: boolean
  prompt?: string | ((cli: BridgeEngine) => string)
  welcome?: string | BridgeOutputLine | Array<string | BridgeOutputLine>
  showWelcome?: boolean
  maxHistory?: number
  maxOutput?: number
  ariaLabel?: string
  draggable?: boolean
}

export type BridgeVuePropType<T> = PropType<T>
