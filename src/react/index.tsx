import { freedom } from '@blcklab/freedom'
import React, { CSSProperties, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BridgeCLI as Engine, type BridgeCommand, type BridgeOutputLine, type BridgeState } from '../core/engine.js'
import { bridgeStyleVars, type BridgeSizeOptions, type BridgeTheme, type BridgeThemePreset } from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

type FreedomWindow = { destroy?: () => void } | null | undefined

export type BridgeReactSlots = {
  titlebar?: (ctx: BridgeReactSlotContext) => ReactNode
  controls?: (ctx: BridgeReactSlotContext) => ReactNode
  output?: (ctx: BridgeReactSlotContext) => ReactNode
  line?: (line: BridgeOutputLine, index: number, ctx: BridgeReactSlotContext) => ReactNode
  inputbar?: (ctx: BridgeReactSlotContext) => ReactNode
}

export type BridgeReactSlotContext = {
  state: BridgeState
  engine: Engine
  close: () => void
  minimize: () => void
  toggleFullscreen: () => void
  fullscreen: boolean
}

export type BridgeCLIProps = BridgeSizeOptions & {
  open?: boolean
  onClose?: () => void
  name?: string
  commands?: BridgeCommand[]
  colors?: string[]
  theme?: BridgeTheme
  themePreset?: BridgeThemePreset
  prompt?: string | ((cli: Engine) => string)
  welcome?: string | BridgeOutputLine | Array<string | BridgeOutputLine>
  showWelcome?: boolean
  maxHistory?: number
  maxOutput?: number
  ariaLabel?: string
  slots?: BridgeReactSlots
  engineRef?: React.MutableRefObject<Engine | null>
  draggable?: boolean
  autoClose?: boolean
  overlay?: boolean
  autoFocus?: boolean
  minimizable?: boolean
  fullscreenable?: boolean
  onMinimize?: () => void
  onFullscreenChange?: (fullscreen: boolean) => void
}

function OutputLine({ line, index, ctx }: { line: BridgeOutputLine; index: number; ctx: BridgeReactSlotContext }) {
  const custom = ctx.state && undefined
  void custom
  if (line.spans) {
    return (
      <div className={`bridge-line ${line.kind === 'logo' ? 'bridge-line--logo' : ''}`}>
        {line.spans.map((span, spanIndex) => (
          <span key={spanIndex} style={{ color: span.color }}>{span.text}</span>
        ))}
      </div>
    )
  }
  return <div className="bridge-line" style={{ color: line.color }}>{line.text}</div>
}

export function BridgeCLI({
  open = false,
  onClose,
  name = 'bridge',
  commands = [],
  colors = ['#8b5cf6', '#3b82f6', '#06b6d4'],
  theme = {},
  themePreset = 'night',
  width,
  zIndex = 50,
  caretColor,
  transparency,
  position = 'center',
  prompt,
  welcome,
  showWelcome = true,
  maxHistory,
  maxOutput,
  ariaLabel,
  slots = {},
  engineRef,
  draggable = true,
  autoClose = false,
  overlay = false,
  autoFocus = true,
  minimizable = true,
  fullscreenable = true,
  onMinimize,
  onFullscreenChange,
}: BridgeCLIProps) {
  injectBridgeStyles()
  const [state, setState] = useState<BridgeState | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const wasMinimizedRef = useRef(false)
  const outputRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const terminalRef = useRef<HTMLDivElement | null>(null)

  const engine = useMemo(() => new Engine({ onChange: setState }), [])

  useEffect(() => {
    if (engineRef) engineRef.current = engine
    return () => {
      if (engineRef) engineRef.current = null
    }
  }, [engine, engineRef])

  useEffect(() => {
    engine.setOptions({ name, commands, colors, prompt, welcome, showWelcome, maxHistory, maxOutput })
  }, [engine, name, commands, colors, prompt, welcome, showWelcome, maxHistory, maxOutput])

  useEffect(() => {
    setIsReady(false)
    if (!open) return

    if (wasMinimizedRef.current) {
      wasMinimizedRef.current = false
    } else {
      engine.boot()
    }
  }, [open, engine])

  useEffect(() => {
    if (!outputRef.current) return
    outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [state?.output.length, state?.headers.length])

  useEffect(() => {
    if (!open || !terminalRef.current) return

    setIsReady(false)
    let disposed = false
    let frame = 0
    let innerFrame = 0
    let freedomWindow: FreedomWindow = null

    frame = requestAnimationFrame(() => {
      if (disposed || !terminalRef.current) return
      if (draggable) freedomWindow = freedom.window(terminalRef.current) as FreedomWindow
      innerFrame = requestAnimationFrame(() => {
        if (disposed) return
        setIsReady(true)
        if (autoFocus) inputRef.current?.focus({ preventScroll: true })
      })
    })

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      cancelAnimationFrame(innerFrame)
      freedomWindow?.destroy?.()
    }
  }, [open, draggable, autoFocus])

  const close = useCallback(() => {
    wasMinimizedRef.current = false
    setIsFullscreen(false)
    onClose?.()
  }, [onClose])

  const minimize = useCallback(() => {
    if (!minimizable) return
    wasMinimizedRef.current = true
    onMinimize?.()
    onClose?.()
  }, [minimizable, onClose, onMinimize])

  const toggleFullscreen = useCallback(() => {
    if (!fullscreenable) return
    setIsFullscreen((current) => {
      const next = !current
      onFullscreenChange?.(next)
      return next
    })
    if (autoFocus) requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
  }, [autoFocus, fullscreenable, onFullscreenChange])

  const onKeyDown = useCallback(async (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') return close()
    if (event.key === 'Enter') {
      event.preventDefault()
      const value = engine.input
      engine.setInput('')
      await engine.run(value)
      return
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      engine.navigateHistory(event.key === 'ArrowUp' ? 'up' : 'down')
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      engine.autocomplete()
    }
  }, [close, engine, open])

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onKeyDown])

  if (!open || !state) return null

  const ctx: BridgeReactSlotContext = { state, engine, close, minimize, toggleFullscreen, fullscreen: isFullscreen }
  const lines = [...state.headers, ...state.output]
  const style = bridgeStyleVars({ theme, themePreset, width, zIndex, caretColor, transparency, position }) as CSSProperties
  const positionClass = position ? `bridge-overlay--positioned bridge-position--${position}` : ''

  return (
    <div className={`bridge-overlay ${positionClass} ${overlay ? 'bridge-overlay--visible' : ''} ${isReady ? 'bridge-overlay--ready' : ''}`} style={style} onClick={(event) => autoClose && event.target === event.currentTarget && close()}>
      <div ref={terminalRef} className={`bridge-terminal ${isFullscreen ? 'bridge-terminal--fullscreen' : ''}`} role="dialog" aria-modal="true" aria-label={ariaLabel ?? `${name} terminal`}>
        {slots.titlebar?.(ctx) ?? (
          <div className="bridge-titlebar">
            <div className="bridge-dots">
              {slots.controls?.(ctx) ?? (
                <>
                  <button className="bridge-dot bridge-dot--close" type="button" aria-label="Close terminal" onClick={close} />
                  <button className="bridge-dot bridge-dot--minimize" type="button" aria-label="Minimize terminal" onClick={minimize} />
                  <button className="bridge-dot bridge-dot--maximize" type="button" aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggleFullscreen} />
                </>
              )}
            </div>
            <span className="bridge-title">{name} terminal</span>
          </div>
        )}

        <div className="bridge-output" ref={outputRef} role="log" aria-live="polite">
          {slots.output?.(ctx) ?? lines.map((line, index) => (
            <React.Fragment key={index}>{slots.line?.(line, index, ctx) ?? <OutputLine line={line} index={index} ctx={ctx} />}</React.Fragment>
          ))}
        </div>

        {slots.inputbar?.(ctx) ?? (
          <div className="bridge-inputbar">
            <span className="bridge-prompt">{state.prompt}</span>
            <div className="bridge-input-wrap">
              <span className="bridge-ghost" aria-hidden="true">{state.suggestion ? `${' '.repeat(state.input.length)}${state.suggestion}` : ''}</span>
              <input
                ref={inputRef}
                className="bridge-input"
                aria-label="Terminal command"
                autoComplete="off"
                spellCheck={false}
                value={state.input}
                onChange={(event) => engine.setInput(event.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BridgeCLI
export type { BridgeCommand, BridgeOutputLine, BridgeState }
