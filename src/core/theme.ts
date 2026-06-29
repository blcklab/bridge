export type BridgeThemePreset = 'night' | 'light' | 'cobalt' | 'carbon' | (string & {})

export type BridgePosition =
  | 'center'
  | 'middle'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

export type BridgeTheme = {
  overlay?: string
  overlayBlur?: string
  bg?: string
  border?: string
  text?: string
  muted?: string
  prompt?: string
  accent?: string
  caret?: string
  shadow?: string
  radius?: string
  font?: string
}

export type BridgeSizeOptions = {
  width?: string
  zIndex?: number | string
  caretColor?: string
  transparency?: number | string
  position?: BridgePosition
}

export const bridgeThemes: Record<string, Required<BridgeTheme>> = {
  night: {
    overlay: 'rgba(0, 0, 0, 0.45)',
    overlayBlur: '4px',
    bg: 'rgba(9, 10, 14, 0.9)',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#e5e7eb',
    muted: 'rgba(229, 231, 235, 0.45)',
    prompt: '#4ade80',
    accent: '#8b5cf6',
    caret: '#8b5cf6',
    shadow: '0 24px 80px rgba(0, 0, 0, 0.72)',
    radius: '1rem',
    font: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  light: {
    overlay: 'rgba(15, 23, 42, 0.18)',
    overlayBlur: '5px',
    bg: 'rgba(255, 255, 255, 0.96)',
    border: 'rgba(15, 23, 42, 0.14)',
    text: '#111827',
    muted: 'rgba(17, 24, 39, 0.52)',
    prompt: '#047857',
    accent: '#2563eb',
    caret: '#2563eb',
    shadow: '0 24px 70px rgba(15, 23, 42, 0.2)',
    radius: '1rem',
    font: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  cobalt: {
    overlay: 'rgba(2, 6, 23, 0.5)',
    overlayBlur: '4px',
    bg: 'rgba(15, 23, 42, 0.92)',
    border: 'rgba(125, 211, 252, 0.24)',
    text: '#e0f2fe',
    muted: 'rgba(224, 242, 254, 0.5)',
    prompt: '#38bdf8',
    accent: '#facc15',
    caret: '#facc15',
    shadow: '0 24px 80px rgba(2, 6, 23, 0.65)',
    radius: '1rem',
    font: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  carbon: {
    overlay: 'rgba(17, 24, 39, 0.42)',
    overlayBlur: '4px',
    bg: 'rgba(28, 28, 30, 0.94)',
    border: 'rgba(255, 255, 255, 0.14)',
    text: '#f5f5f5',
    muted: 'rgba(245, 245, 245, 0.46)',
    prompt: '#f97316',
    accent: '#22d3ee',
    caret: '#f97316',
    shadow: '0 24px 80px rgba(0, 0, 0, 0.6)',
    radius: '1rem',
    font: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
}

export const defaultBridgeTheme = bridgeThemes.night

export function resolveBridgeTheme(theme: BridgeTheme = {}, preset: BridgeThemePreset = 'night') {
  const base = bridgeThemes[preset] ?? defaultBridgeTheme
  return { ...base, ...theme }
}

export function toCssVars(theme: BridgeTheme = {}, preset: BridgeThemePreset = 'night') {
  const resolved = resolveBridgeTheme(theme, preset)
  return {
    '--bridge-overlay': resolved.overlay,
    '--bridge-overlay-blur': resolved.overlayBlur,
    '--bridge-bg': resolved.bg,
    '--bridge-border': resolved.border,
    '--bridge-text': resolved.text,
    '--bridge-muted': resolved.muted,
    '--bridge-prompt': resolved.prompt,
    '--bridge-accent': resolved.accent,
    '--bridge-caret': resolved.caret,
    '--bridge-shadow': resolved.shadow,
    '--bridge-radius': resolved.radius,
    '--bridge-font': resolved.font,
  } satisfies Record<string, string>
}

function toTransparencyPercent(value: number | string) {
  if (typeof value === 'number') {
    const clamped = Math.min(1, Math.max(0, value))
    return `${clamped * 100}%`
  }

  const trimmed = value.trim()
  const numeric = Number(trimmed)

  if (Number.isFinite(numeric)) {
    const clamped = numeric <= 1 ? Math.min(1, Math.max(0, numeric)) * 100 : Math.min(100, Math.max(0, numeric))
    return `${clamped}%`
  }

  return trimmed
}

export function toSizeVars(options: BridgeSizeOptions = {}) {
  const vars: Record<string, string> = {}
  if (options.width) vars['--bridge-width'] = options.width
  vars['--bridge-z-index'] = String(options.zIndex ?? 50)
  if (options.caretColor) vars['--bridge-caret'] = options.caretColor
  if (options.transparency !== undefined) {
    vars['--bridge-bg-visibility'] = toTransparencyPercent(options.transparency)
  }
  return vars
}

export function bridgeStyleVars(
  options: BridgeSizeOptions & {
    theme?: BridgeTheme
    themePreset?: BridgeThemePreset
    preset?: BridgeThemePreset
  } = {},
) {
  const { theme, themePreset, preset, ...size } = options
  return {
    ...toCssVars(theme, themePreset ?? preset ?? 'night'),
    ...toSizeVars(size),
  }
}
