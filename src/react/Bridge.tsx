import { freedom } from '@blcklab/freedom'
import React, { CSSProperties, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BridgeEngine as Engine, type BridgeCommand, type BridgeOutputLine, type BridgeState } from '../core/engine.js'
import { bridgeStyleVars, type BridgePosition, type BridgeSizeOptions, type BridgeTheme, type BridgeThemePreset } from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

type BridgeWindowPosition = { x: number; y: number }
type BridgeWindowSize = { width: number; height: number }
type BridgeWindowGeometry = { position: BridgeWindowPosition; size: BridgeWindowSize }
type FreedomWindow = {
  destroy?: () => void
  getPosition?: () => BridgeWindowPosition
  getSize?: () => BridgeWindowSize
  setPosition?: (position: BridgeWindowPosition) => void
  setSize?: (size: BridgeWindowSize) => void
} | null | undefined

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

export type BridgeProps = BridgeSizeOptions & {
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
      <div className={`bridge-line ${line.kind === 'logo' ? 'bridge-line--logo' : line.kind === 'command' ? 'bridge-line--command' : ''}`}>
        {line.spans.map((span, spanIndex) => (
          <span key={spanIndex} style={{ color: span.color }}>{span.text}</span>
        ))}
      </div>
    )
  }
  return <div className={`bridge-line ${line.kind === 'command' ? 'bridge-line--command' : ''}`} style={{ color: line.kind === 'command' ? 'var(--bridge-command-text, var(--bridge-text))' : line.color }}>{line.text}</div>
}

export function Bridge({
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
}: BridgeProps) {
  injectBridgeStyles()
  const [state, setState] = useState<BridgeState | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const wasMinimizedRef = useRef(false)
  const lastPositionRef = useRef<BridgePosition | undefined>(position)
  const freedomWindowRef = useRef<FreedomWindow>(null)
  const savedGeometryRef = useRef<BridgeWindowGeometry | null>(null)
  const outputRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const terminalRef = useRef<HTMLDivElement | null>(null)

  const engine = useMemo(() => new Engine({ onChange: setState }), [])

  const saveGeometry = useCallback(() => {
    const position = freedomWindowRef.current?.getPosition?.()
    const size = freedomWindowRef.current?.getSize?.()
    if (!position || !size) return
    savedGeometryRef.current = { position: { ...position }, size: { ...size } }
  }, [])

  const restoreGeometry = useCallback(() => {
    const geometry = savedGeometryRef.current
    const win = freedomWindowRef.current
    if (!geometry || !win) return
    win.setPosition?.(geometry.position)
    win.setSize?.(geometry.size)
  }, [])

  const getTitlebarHeight = useCallback(() => {
    return terminalRef.current?.querySelector<HTMLElement>('.bridge-titlebar')?.getBoundingClientRect().height || 44
  }, [])

  const getViewportGap = useCallback(() => {
    return typeof window === 'undefined' ? 16 : window.innerWidth <= 640 ? 12 : 16
  }, [])

  const clamp = useCallback((value: number, min: number, max: number) => {
    return Math.min(max, Math.max(min, value))
  }, [])

  const getInitialFreedomSize = useCallback((): BridgeWindowSize => {
    const gap = getViewportGap()
    const rect = terminalRef.current?.getBoundingClientRect()
    const fallbackWidth = Math.min(896, Math.max(280, typeof window === 'undefined' ? 896 : window.innerWidth - gap * 2))
    const fallbackHeight = Math.min(576, Math.max(getTitlebarHeight(), typeof window === 'undefined' ? 576 : window.innerHeight - gap * 2))
    const width = rect?.width || fallbackWidth
    const height = rect?.height || fallbackHeight

    if (typeof window === 'undefined') {
      return { width: Math.round(width), height: Math.round(height) }
    }

    return {
      width: Math.round(clamp(width, 260, window.innerWidth - gap * 2)),
      height: Math.round(clamp(height, getTitlebarHeight(), window.innerHeight - gap * 2)),
    }
  }, [clamp, getTitlebarHeight, getViewportGap])

  const resolveFreedomInitialPosition = useCallback((size: BridgeWindowSize): BridgeWindowPosition => {
    const preset: BridgePosition = position || 'center'
    if (typeof window === 'undefined') return { x: 16, y: 16 }

    const gap = getViewportGap()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const isMobile = vw <= 640
    const centerX = (vw - size.width) / 2
    const centerY = (vh - size.height) / 2

    let x = centerX
    let y = centerY

    if (preset === 'top') y = gap
    else if (preset === 'bottom') y = vh - size.height - gap
    else if (preset === 'left') x = isMobile ? centerX : gap
    else if (preset === 'right') x = isMobile ? centerX : vw - size.width - gap
    else if (preset === 'top-left') { x = isMobile ? centerX : gap; y = gap }
    else if (preset === 'top-right') { x = isMobile ? centerX : vw - size.width - gap; y = gap }
    else if (preset === 'bottom-left') { x = isMobile ? centerX : gap; y = vh - size.height - gap }
    else if (preset === 'bottom-right') { x = isMobile ? centerX : vw - size.width - gap; y = vh - size.height - gap }

    return {
      x: Math.round(clamp(x, gap, Math.max(gap, vw - size.width - gap))),
      y: Math.round(clamp(y, gap, Math.max(gap, vh - size.height - gap))),
    }
  }, [clamp, getViewportGap, position])

  const createFreedomOptions = useCallback(() => {
    const size = getInitialFreedomSize()
    return {
      dragHandle: '.bridge-titlebar',
      positioning: 'fixed' as const,
      bounds: 'viewport' as const,
      initialSize: size,
      initialPosition: savedGeometryRef.current ? undefined : resolveFreedomInitialPosition(size),
      minWidth: 260,
      minHeight: getTitlebarHeight(),
    }
  }, [getInitialFreedomSize, getTitlebarHeight, resolveFreedomInitialPosition])

  const collapseToHeader = useCallback(() => {
    const size = freedomWindowRef.current?.getSize?.()
    if (!size) return
    freedomWindowRef.current?.setSize?.({ width: size.width, height: getTitlebarHeight() })
  }, [getTitlebarHeight])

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
    if (lastPositionRef.current === position) return
    lastPositionRef.current = position
    savedGeometryRef.current = null

    if (!open || isFullscreen) return

    const win = freedomWindowRef.current
    if (!win) return

    const size = win.getSize?.() ?? getInitialFreedomSize()
    win.setPosition?.(resolveFreedomInitialPosition(size))
  }, [getInitialFreedomSize, isFullscreen, open, position, resolveFreedomInitialPosition])

  useEffect(() => {
    if (!open || !terminalRef.current) return

    setIsReady(false)
    let disposed = false
    let frame = 0
    let innerFrame = 0
    frame = requestAnimationFrame(() => {
      if (disposed || !terminalRef.current) return
      if (draggable) {
        freedomWindowRef.current = freedom.window(terminalRef.current, createFreedomOptions()) as FreedomWindow
        restoreGeometry()
      }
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
      if (!wasMinimizedRef.current) saveGeometry()
      freedomWindowRef.current?.destroy?.()
      freedomWindowRef.current = null
    }
  }, [open, draggable, autoFocus, restoreGeometry, saveGeometry, createFreedomOptions])

  const close = useCallback(() => {
    wasMinimizedRef.current = false
    saveGeometry()
    setIsFullscreen(false)
    onClose?.()
  }, [onClose, saveGeometry])

  const minimize = useCallback(() => {
    if (!minimizable) return
    saveGeometry()
    collapseToHeader()
    wasMinimizedRef.current = true
    onMinimize?.()
    onClose?.()
  }, [collapseToHeader, minimizable, onClose, onMinimize, saveGeometry])

  const toggleFullscreen = useCallback(() => {
    if (!fullscreenable) return
    setIsFullscreen((current) => {
      const next = !current
      if (next) saveGeometry()
      onFullscreenChange?.(next)
      requestAnimationFrame(() => {
        if (!next) restoreGeometry()
        if (autoFocus) inputRef.current?.focus({ preventScroll: true })
      })
      return next
    })
  }, [autoFocus, fullscreenable, onFullscreenChange, restoreGeometry, saveGeometry])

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
  const positionClass = [
    'bridge-overlay--positioned',
    (overlay || autoClose) && 'bridge-overlay--interactive',
    !draggable && 'bridge-overlay--layout',
    !draggable && position && `bridge-position--${position}`,
  ].filter(Boolean).join(' ')

  return (
    <div className={`bridge-overlay ${positionClass} ${overlay ? 'bridge-overlay--visible' : ''} ${isReady ? 'bridge-overlay--ready' : ''}`} style={style} onClick={(event) => autoClose && event.target === event.currentTarget && close()}>
      <div ref={terminalRef} className={`bridge-terminal ${draggable ? 'bridge-terminal--freedom' : ''} ${isFullscreen ? 'bridge-terminal--fullscreen' : ''}`} role="dialog" aria-modal="true" aria-label={ariaLabel ?? `${name} terminal`}>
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

export default Bridge
export type { BridgeCommand, BridgeOutputLine, BridgeState }
