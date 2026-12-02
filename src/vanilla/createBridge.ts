import { freedom } from '@blcklab/freedom'
import { BridgeEngine as Engine, type BridgeOutputLine } from '../core/engine.js'
import { bridgeStyleVars, type BridgePosition } from '../core/theme.js'
import type { BridgeInstance, BridgeVanillaSlotContext, CreateBridgeOptions } from './types.js'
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

function toNode(value: Node | string | null | undefined) {
  if (!value) return null
  if (value instanceof Node) return value
  const span = document.createElement('span')
  span.textContent = value
  return span
}

function renderLine(line: BridgeOutputLine) {
  const element = document.createElement('div')
  element.className = `bridge-line ${line.kind === 'logo' ? 'bridge-line--logo' : line.kind === 'command' ? 'bridge-line--command' : ''}`
  if (line.spans) {
    for (const span of line.spans) {
      const child = document.createElement('span')
      child.style.color = span.color ?? ''
      child.textContent = span.text
      element.appendChild(child)
    }
    return element
  }
  element.style.color = line.kind === 'command' ? 'var(--bridge-command-text, var(--bridge-text))' : (line.color ?? '')
  element.textContent = line.text ?? ''
  return element
}

export function createBridge(options: CreateBridgeOptions = {}): BridgeInstance {
  if (typeof document === 'undefined') {
    throw new Error('createBridge() can only run in a browser environment.')
  }

  injectBridgeStyles()

  const {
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
    mountTo = document.body,
    hotkey = null,
    ariaLabel,
    slots = {},
    draggable = true,
    autoClose = false,
    overlay: showOverlay = false,
    autoFocus = true,
    minimizable = true,
    fullscreenable = true,
    onMinimize,
    onFullscreenChange,
  } = options

  let isOpen = false
  let isFullscreen = false
  let wasMinimized = false
  let freedomWindow: FreedomWindow = null
  let savedGeometry: BridgeWindowGeometry | null = null
  let state = null as ReturnType<Engine['getState']> | null

  const overlay = document.createElement('div')
  overlay.className = [
    'bridge-overlay',
    'bridge-overlay--positioned',
    (showOverlay || autoClose) && 'bridge-overlay--interactive',
    !draggable && 'bridge-overlay--layout',
    !draggable && position && `bridge-position--${position}`,
    showOverlay && 'bridge-overlay--visible',
  ].filter(Boolean).join(' ')
  overlay.style.display = 'none'

  const terminal = document.createElement('div')
  terminal.className = ['bridge-terminal', draggable && 'bridge-terminal--freedom'].filter(Boolean).join(' ')
  terminal.setAttribute('role', 'dialog')
  terminal.setAttribute('aria-modal', 'true')
  terminal.setAttribute('aria-label', ariaLabel ?? `${name} terminal`)
  Object.assign(overlay.style, bridgeStyleVars({ theme, themePreset, width, zIndex, caretColor, transparency, position }))

  const output = document.createElement('div')
  output.className = 'bridge-output'
  output.setAttribute('role', 'log')
  output.setAttribute('aria-live', 'polite')

  const input = document.createElement('input')
  input.className = 'bridge-input'
  input.autocomplete = 'off'
  input.spellcheck = false
  input.setAttribute('aria-label', 'Terminal command')

  const promptEl = document.createElement('span')
  promptEl.className = 'bridge-prompt'

  const ghost = document.createElement('span')
  ghost.className = 'bridge-ghost'
  ghost.setAttribute('aria-hidden', 'true')

  const engine = new Engine({ name, commands, colors, prompt, welcome, showWelcome, maxHistory, maxOutput })
  // Subscriptions render immediately; the engine binding must exist first.
  engine.subscribe(render)

  function getTitlebarHeight() {
    return terminal.querySelector<HTMLElement>('.bridge-titlebar')?.getBoundingClientRect().height || 44
  }

  function getViewportGap() {
    return window.innerWidth <= 640 ? 12 : 16
  }

  function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value))
  }

  function getInitialFreedomSize(): BridgeWindowSize {
    const gap = getViewportGap()
    const rect = terminal.getBoundingClientRect()
    const fallbackWidth = Math.min(896, Math.max(280, window.innerWidth - gap * 2))
    const fallbackHeight = Math.min(576, Math.max(getTitlebarHeight(), window.innerHeight - gap * 2))
    const width = rect.width || fallbackWidth
    const height = rect.height || fallbackHeight

    return {
      width: Math.round(clamp(width, 260, window.innerWidth - gap * 2)),
      height: Math.round(clamp(height, getTitlebarHeight(), window.innerHeight - gap * 2)),
    }
  }

  function resolveFreedomInitialPosition(size: BridgeWindowSize): BridgeWindowPosition {
    const preset: BridgePosition = position || 'center'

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
  }

  function createFreedomOptions() {
    const size = getInitialFreedomSize()
    return {
      dragHandle: '.bridge-titlebar',
      positioning: 'fixed' as const,
      bounds: 'viewport' as const,
      initialSize: size,
      initialPosition: savedGeometry ? undefined : resolveFreedomInitialPosition(size),
      minWidth: 260,
      minHeight: getTitlebarHeight(),
    }
  }

  function saveGeometry() {
    const position = freedomWindow?.getPosition?.()
    const size = freedomWindow?.getSize?.()
    if (!position || !size) return
    savedGeometry = { position: { ...position }, size: { ...size } }
  }

  function restoreGeometry() {
    if (!freedomWindow || !savedGeometry) return
    freedomWindow.setPosition?.(savedGeometry.position)
    freedomWindow.setSize?.(savedGeometry.size)
  }

  function collapseToHeader() {
    const size = freedomWindow?.getSize?.()
    if (!size) return
    freedomWindow?.setSize?.({ width: size.width, height: getTitlebarHeight() })
  }

  function mountFreedomWindow() {
    if (!draggable || freedomWindow) return
    freedomWindow = freedom.window(terminal, createFreedomOptions()) as FreedomWindow
    restoreGeometry()
  }

  function destroyFreedomWindow(save = true) {
    if (save) saveGeometry()
    freedomWindow?.destroy?.()
    freedomWindow = null
  }

  function context(): BridgeVanillaSlotContext {
    return { state: state ?? engine.getState(), engine, open, close, minimize, toggle, toggleFullscreen, fullscreen: isFullscreen }
  }

  function buildChrome() {
    terminal.textContent = ''

    const titlebar = (toNode(slots.titlebar?.(context())) ?? document.createElement('div')) as HTMLElement
    if (!slots.titlebar) {
      titlebar.className = 'bridge-titlebar'
      const dots = document.createElement('div')
      dots.className = 'bridge-dots'
      const controls = toNode(slots.controls?.(context()))
      if (controls) dots.appendChild(controls)
      else {
        const closeButton = document.createElement('button')
        closeButton.className = 'bridge-dot bridge-dot--close'
        closeButton.type = 'button'
        closeButton.setAttribute('aria-label', 'Close terminal')
        closeButton.addEventListener('click', close)
        const minimizeButton = document.createElement('button')
        minimizeButton.className = 'bridge-dot bridge-dot--minimize'
        minimizeButton.type = 'button'
        minimizeButton.setAttribute('aria-label', 'Minimize terminal')
        minimizeButton.addEventListener('click', minimize)
        const maximizeButton = document.createElement('button')
        maximizeButton.className = 'bridge-dot bridge-dot--maximize'
        maximizeButton.type = 'button'
        maximizeButton.setAttribute('aria-label', 'Enter fullscreen')
        maximizeButton.addEventListener('click', toggleFullscreen)
        dots.append(closeButton, minimizeButton, maximizeButton)
      }
      const title = document.createElement('span')
      title.className = 'bridge-title'
      title.textContent = `${name} terminal`
      titlebar.append(dots, title)
    }

    const inputbar = (toNode(slots.inputbar?.(context())) ?? document.createElement('div')) as HTMLElement
    if (!slots.inputbar) {
      inputbar.className = 'bridge-inputbar'
      const wrap = document.createElement('div')
      wrap.className = 'bridge-input-wrap'
      wrap.append(ghost, input)
      inputbar.append(promptEl, wrap)
    }

    terminal.append(titlebar, output, inputbar)
  }

  function render(nextState: ReturnType<Engine['getState']>) {
    state = nextState
    const ctx = context()
    output.textContent = ''
    const customOutput = toNode(slots.output?.(ctx))
    if (customOutput) output.appendChild(customOutput)
    else {
      const fragment = document.createDocumentFragment()
      for (const [index, line] of [...nextState.headers, ...nextState.output].entries()) {
        fragment.appendChild(toNode(slots.line?.(line, index, ctx)) ?? renderLine(line))
      }
      output.appendChild(fragment)
    }
    promptEl.textContent = nextState.prompt
    if (input.value !== nextState.input) input.value = nextState.input
    ghost.textContent = nextState.suggestion ? `${' '.repeat(nextState.input.length)}${nextState.suggestion}` : ''
    output.scrollTop = output.scrollHeight
  }

  async function onKeyDown(event: KeyboardEvent) {
    if (hotkey && event.key === hotkey) {
      event.preventDefault()
      toggle()
      return
    }
    if (!isOpen) return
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
  }

  input.addEventListener('input', () => engine.setInput(input.value))
  overlay.addEventListener('click', (event) => autoClose && event.target === overlay && close())
  window.addEventListener('keydown', onKeyDown)
  buildChrome()
  overlay.appendChild(terminal)
  mountTo.appendChild(overlay)

  function open() {
    if (isOpen) return
    isOpen = true
    overlay.classList.remove('bridge-overlay--ready')
    overlay.style.display = 'block'
    if (wasMinimized) {
      wasMinimized = false
    } else {
      engine.boot()
    }

    requestAnimationFrame(() => {
      mountFreedomWindow()
      requestAnimationFrame(() => {
        if (!isOpen) return
        overlay.classList.add('bridge-overlay--ready')
        if (autoFocus) input.focus({ preventScroll: true })
      })
    })
  }

  function hideTerminal(save = true) {
    isOpen = false
    overlay.classList.remove('bridge-overlay--ready')
    destroyFreedomWindow(save)
    overlay.style.display = 'none'
  }

  function close() {
    if (!isOpen) return
    wasMinimized = false
    saveGeometry()
    setFullscreen(false)
    hideTerminal()
  }

  function minimize() {
    if (!isOpen || !minimizable) return
    saveGeometry()
    collapseToHeader()
    wasMinimized = true
    onMinimize?.()
    hideTerminal(false)
  }

  function setFullscreen(value: boolean) {
    if (!fullscreenable && value) return
    if (value && !isFullscreen) saveGeometry()
    isFullscreen = value
    terminal.classList.toggle('bridge-terminal--fullscreen', isFullscreen)
    if (!isFullscreen) requestAnimationFrame(() => restoreGeometry())
    onFullscreenChange?.(isFullscreen)
  }

  function toggleFullscreen() {
    if (!fullscreenable) return
    setFullscreen(!isFullscreen)
    if (autoFocus) requestAnimationFrame(() => input.focus({ preventScroll: true }))
  }

  function toggle() {
    isOpen ? close() : open()
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown)
    destroyFreedomWindow()
    overlay.remove()
    ;(engine as unknown as { destroy?: () => void }).destroy?.()
  }

  return { engine, element: overlay, open, close, minimize, toggle, toggleFullscreen, destroy }
}

