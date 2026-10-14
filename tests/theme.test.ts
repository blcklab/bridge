import { describe, expect, it } from 'vitest'
import { bridgeStyleVars, toCssVars, type BridgeThemePreset } from '../src/core/theme.js'
import { bridgeCSS } from '../src/style.js'

describe('Bridge theming', () => {
  it('maps command-list theme overrides to CSS variables', () => {
    const vars = toCssVars({
      commandBg: 'rgba(3, 7, 18, 0.24)',
      commandBorder: 'rgba(255, 255, 255, 0.08)',
      commandText: 'rgba(226, 232, 240, 0.88)',
      commandRadius: '0.55rem',
    }, 'premiumGlass')

    expect(vars['--bridge-command-bg']).toBe('rgba(3, 7, 18, 0.24)')
    expect(vars['--bridge-command-border']).toBe('rgba(255, 255, 255, 0.08)')
    expect(vars['--bridge-command-text']).toBe('rgba(226, 232, 240, 0.88)')
    expect(vars['--bridge-command-radius']).toBe('0.55rem')
  })

  it('leaves command variables unset when the preset should inherit the built-in CSS defaults', () => {
    const vars = bridgeStyleVars({ themePreset: 'light' })

    expect(vars['--bridge-command-bg']).toBeUndefined()
    expect(vars['--bridge-command-border']).toBeUndefined()
    expect(vars['--bridge-command-text']).toBeUndefined()
    expect(vars['--bridge-command-radius']).toBeUndefined()
  })

  it('ships the command-list rules in the runtime-injected stylesheet', () => {
    expect(bridgeCSS).toContain('.bridge-line--command')
    expect(bridgeCSS).toContain('--bridge-command-bg')
    expect(bridgeCSS).toContain('--bridge-command-text')
  })

  it('includes premiumGlass in the typed preset names', () => {
    const preset: BridgeThemePreset = 'premiumGlass'
    expect(preset).toBe('premiumGlass')
  })
})
