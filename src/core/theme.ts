export type BridgeThemePreset =
  | 'night'
  | 'light'
  | 'cobalt'
  | 'carbon'
  | 'premiumGlass'
  | 'glass'
  | 'frost'
  | 'aurora'
  | 'obsidian'
  | 'rose-glass'
  | 'emerald-glass'
  | 'sunset-glass'
  | 'ocean-glass'
  | 'violet-glass'
  | (string & {})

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
  terminalBlur?: string
  terminalSaturation?: string
  glow?: string
  commandBg?: string
  commandBorder?: string
  commandText?: string
  commandRadius?: string
}

export type BridgeSizeOptions = {
  width?: string
  zIndex?: number | string
  caretColor?: string
  transparency?: number | string
  position?: BridgePosition
}

const monoFont =
  "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"

type BridgeCommandThemeKey = 'commandBg' | 'commandBorder' | 'commandText' | 'commandRadius'
type BridgePresetTheme = Required<Omit<BridgeTheme, BridgeCommandThemeKey>> & Partial<Pick<BridgeTheme, BridgeCommandThemeKey>>

export const bridgeThemes: Record<string, BridgePresetTheme> = {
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
    font: monoFont,
    terminalBlur: '24px',
    terminalSaturation: '140%',
    glow: 'none',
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
    font: monoFont,
    terminalBlur: '22px',
    terminalSaturation: '130%',
    glow: 'none',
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
    font: monoFont,
    terminalBlur: '24px',
    terminalSaturation: '145%',
    glow: 'none',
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
    font: monoFont,
    terminalBlur: '24px',
    terminalSaturation: '140%',
    glow: 'none',
  },

  premiumGlass: {
  overlay: 'rgba(2, 6, 23, 0.28)',
  overlayBlur: '14px',

  bg: 'linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(30, 41, 59, 0.48))',
  border: 'rgba(255, 255, 255, 0.26)',

  text: '#f8fafc',
  muted: 'rgba(248, 250, 252, 0.62)',

  prompt: '#bef264',
  accent: '#93c5fd',
  caret: '#bfdbfe',

  shadow: `
    0 32px 90px rgba(2, 6, 23, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(255, 255, 255, 0.06)
  `,

  radius: '1.35rem',
  font: monoFont,

  terminalBlur: '0px',
  terminalSaturation: '185%',

  glow: `
    radial-gradient(circle at top left, rgba(147, 197, 253, 0.22), transparent 34%),
    radial-gradient(circle at bottom right, rgba(167, 243, 208, 0.14), transparent 38%),
    linear-gradient(135deg, rgba(255,255,255,0.16), transparent 42%)
  `,
},
  // Glass presets
  glass: {
    overlay: 'rgba(2, 6, 23, 0.18)',
    overlayBlur: '8px',
    bg: 'rgba(15, 23, 42, 0.62)',
    border: 'rgba(255, 255, 255, 0.22)',
    text: '#f8fafc',
    muted: 'rgba(248, 250, 252, 0.56)',
    prompt: '#a7f3d0',
    accent: '#93c5fd',
    caret: '#93c5fd',
    shadow: '0 28px 90px rgba(2, 6, 23, 0.42)',
    radius: '1.15rem',
    font: monoFont,
    terminalBlur: '0px',
    terminalSaturation: '170%',
    glow: 'linear-gradient(135deg, rgba(255,255,255,0.12), transparent 36%, rgba(147,197,253,0.08))',
  },
  frost: {
    overlay: 'rgba(15, 23, 42, 0.1)',
    overlayBlur: '10px',
    bg: 'rgba(241, 245, 249, 0.68)',
    border: 'rgba(255, 255, 255, 0.65)',
    text: '#0f172a',
    muted: 'rgba(15, 23, 42, 0.55)',
    prompt: '#0f766e',
    accent: '#0284c7',
    caret: '#0284c7',
    shadow: '0 28px 90px rgba(15, 23, 42, 0.2)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '34px',
    terminalSaturation: '180%',
    glow: 'linear-gradient(135deg, rgba(255,255,255,0.42), transparent 42%, rgba(186,230,253,0.28))',
  },
  aurora: {
    overlay: 'rgba(2, 6, 23, 0.32)',
    overlayBlur: '10px',
    bg: 'rgba(8, 13, 28, 0.68)',
    border: 'rgba(125, 211, 252, 0.28)',
    text: '#ecfeff',
    muted: 'rgba(236, 254, 255, 0.52)',
    prompt: '#5eead4',
    accent: '#c084fc',
    caret: '#5eead4',
    shadow: '0 30px 100px rgba(20, 184, 166, 0.18), 0 20px 80px rgba(2, 6, 23, 0.62)',
    radius: '1.25rem',
    font: monoFont,
    terminalBlur: '32px',
    terminalSaturation: '190%',
    glow: 'radial-gradient(circle at 16% 0%, rgba(45,212,191,0.24), transparent 30%), radial-gradient(circle at 84% 20%, rgba(192,132,252,0.2), transparent 28%)',
  },
  obsidian: {
    overlay: 'rgba(0, 0, 0, 0.3)',
    overlayBlur: '8px',
    bg: 'rgba(3, 7, 18, 0.74)',
    border: 'rgba(148, 163, 184, 0.2)',
    text: '#f8fafc',
    muted: 'rgba(248, 250, 252, 0.46)',
    prompt: '#818cf8',
    accent: '#f472b6',
    caret: '#f472b6',
    shadow: '0 28px 100px rgba(0, 0, 0, 0.75)',
    radius: '1.1rem',
    font: monoFont,
    terminalBlur: '26px',
    terminalSaturation: '155%',
    glow: 'linear-gradient(145deg, rgba(148,163,184,0.08), transparent 40%, rgba(244,114,182,0.08))',
  },
  'rose-glass': {
    overlay: 'rgba(80, 7, 36, 0.18)',
    overlayBlur: '10px',
    bg: 'rgba(76, 5, 35, 0.62)',
    border: 'rgba(251, 207, 232, 0.28)',
    text: '#fff1f2',
    muted: 'rgba(255, 241, 242, 0.55)',
    prompt: '#f9a8d4',
    accent: '#fb7185',
    caret: '#fb7185',
    shadow: '0 28px 90px rgba(80, 7, 36, 0.42)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '2px',
    terminalSaturation: '180%',
    glow: 'radial-gradient(circle at 12% 0%, rgba(251,207,232,0.24), transparent 34%), linear-gradient(145deg, rgba(255,255,255,0.08), transparent 48%)',
  },
  'emerald-glass': {
    overlay: 'rgba(2, 44, 34, 0.18)',
    overlayBlur: '10px',
    bg: 'rgba(6, 78, 59, 0.6)',
    border: 'rgba(167, 243, 208, 0.28)',
    text: '#ecfdf5',
    muted: 'rgba(236, 253, 245, 0.55)',
    prompt: '#6ee7b7',
    accent: '#22d3ee',
    caret: '#6ee7b7',
    shadow: '0 28px 90px rgba(6, 78, 59, 0.36)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '2px',
    terminalSaturation: '185%',
    glow: 'radial-gradient(circle at 14% 4%, rgba(110,231,183,0.22), transparent 34%), radial-gradient(circle at 86% 10%, rgba(34,211,238,0.14), transparent 30%)',
  },
  'sunset-glass': {
    overlay: 'rgba(67, 20, 7, 0.2)',
    overlayBlur: '10px',
    bg: 'rgba(67, 20, 7, 0.62)',
    border: 'rgba(253, 186, 116, 0.3)',
    text: '#fff7ed',
    muted: 'rgba(255, 247, 237, 0.55)',
    prompt: '#fdba74',
    accent: '#f472b6',
    caret: '#fdba74',
    shadow: '0 28px 90px rgba(124, 45, 18, 0.36)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '2px',
    terminalSaturation: '180%',
    glow: 'radial-gradient(circle at 14% 0%, rgba(251,146,60,0.24), transparent 34%), radial-gradient(circle at 86% 20%, rgba(244,114,182,0.18), transparent 32%)',
  },
  'ocean-glass': {
    overlay: 'rgba(8, 47, 73, 0.18)',
    overlayBlur: '10px',
    bg: 'rgba(8, 47, 73, 0.62)',
    border: 'rgba(186, 230, 253, 0.28)',
    text: '#f0f9ff',
    muted: 'rgba(240, 249, 255, 0.55)',
    prompt: '#7dd3fc',
    accent: '#2dd4bf',
    caret: '#7dd3fc',
    shadow: '0 28px 90px rgba(8, 47, 73, 0.38)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '2px',
    terminalSaturation: '185%',
    glow: 'radial-gradient(circle at 16% 0%, rgba(125,211,252,0.24), transparent 34%), radial-gradient(circle at 82% 20%, rgba(45,212,191,0.16), transparent 32%)',
  },
  'violet-glass': {
    overlay: 'rgba(46, 16, 101, 0.2)',
    overlayBlur: '10px',
    bg: 'rgba(46, 16, 101, 0.62)',
    border: 'rgba(221, 214, 254, 0.3)',
    text: '#faf5ff',
    muted: 'rgba(250, 245, 255, 0.55)',
    prompt: '#c4b5fd',
    accent: '#22d3ee',
    caret: '#c4b5fd',
    shadow: '0 28px 90px rgba(46, 16, 101, 0.4)',
    radius: '1.2rem',
    font: monoFont,
    terminalBlur: '3px',
    terminalSaturation: '190%',
    glow: 'radial-gradient(circle at 14% 0%, rgba(196,181,253,0.26), transparent 34%), radial-gradient(circle at 86% 18%, rgba(34,211,238,0.14), transparent 32%)',
  },
}

export const defaultBridgeTheme = bridgeThemes.night

export function resolveBridgeTheme(theme: BridgeTheme = {}, preset: BridgeThemePreset = 'night') {
  const base = bridgeThemes[preset] ?? defaultBridgeTheme
  return { ...base, ...theme }
}

export function toCssVars(theme: BridgeTheme = {}, preset: BridgeThemePreset = 'night') {
  const resolved = resolveBridgeTheme(theme, preset)
  const vars: Record<string, string> = {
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
    '--bridge-terminal-blur': resolved.terminalBlur,
    '--bridge-terminal-saturation': resolved.terminalSaturation,
    '--bridge-glow': resolved.glow,
  }

  if (resolved.commandBg !== undefined) vars['--bridge-command-bg'] = resolved.commandBg
  if (resolved.commandBorder !== undefined) vars['--bridge-command-border'] = resolved.commandBorder
  if (resolved.commandText !== undefined) vars['--bridge-command-text'] = resolved.commandText
  if (resolved.commandRadius !== undefined) vars['--bridge-command-radius'] = resolved.commandRadius

  return vars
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
