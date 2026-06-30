import { freedom } from '@blcklab/freedom'
import { BridgeCLI as Engine, type BridgeCommand, type BridgeOutputLine } from '../core/engine.js'
import { bridgeStyleVars, type BridgeSizeOptions, type BridgeTheme, type BridgeThemePreset } from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

type FreedomWindow = { destroy?: () => void } | null | undefined

export type BridgeVanillaSlots = {
  titlebar?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  controls?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  output?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  line?: (line: BridgeOutputLine, index: number, ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
  inputbar?: (ctx: BridgeVanillaSlotContext) => Node | string | null | undefined
}

export type BridgeVanillaSlotContext = {
  state: ReturnType<Engine['getState']>
  engine: Engine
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
  prompt?: string | ((cli: Engine) => string)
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

function toNode(value: Node | string | null | undefined) {
  if (!value) return null
  if (value instanceof Node) return value
  const span = document.createElement('span')
  span.textContent = value
  return span
}

function renderLine(line: BridgeOutputLine) {
  const element = document.createElement('div')
  element.className = `bridge-line ${line.kind === 'logo' ? 'bridge-line--logo' : ''}`
  if (line.spans) {
    for (const span of line.spans) {
      const child = document.createElement('span')
      child.style.color = span.color ?? ''
      child.textContent = span.text
      element.appendChild(child)
    }
    return element
  }
  element.style.color = line.color ?? ''
  element.textContent = line.text ?? ''
  return element
}

export function createBridge(options: CreateBridgeOptions = {}) {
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
  let state = null as ReturnType<Engine['getState']> | null

  const overlay = document.createElement('div')
  overlay.className = ['bridge-overlay', position && 'bridge-overlay--positioned', position && `bridge-position--${position}`, showOverlay && 'bridge-overlay--visible'].filter(Boolean).join(' ')
  overlay.style.display = 'none'

  const terminal = document.createElement('div')
  terminal.className = 'bridge-terminal'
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

  const engine = new Engine({ name, commands, colors, prompt, welcome, showWelcome, maxHistory, maxOutput, onChange: render })

  function mountFreedomWindow() {
    if (!draggable || freedomWindow) return
    freedomWindow = freedom.window(terminal) as FreedomWindow
  }

  function destroyFreedomWindow() {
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
    overlay.style.display = position ? 'flex' : 'block'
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

  function hideTerminal() {
    isOpen = false
    overlay.classList.remove('bridge-overlay--ready')
    destroyFreedomWindow()
    overlay.style.display = 'none'
  }

  function close() {
    if (!isOpen) return
    wasMinimized = false
    setFullscreen(false)
    hideTerminal()
  }

  function minimize() {
    if (!isOpen || !minimizable) return
    wasMinimized = true
    onMinimize?.()
    hideTerminal()
  }

  function setFullscreen(value: boolean) {
    if (!fullscreenable && value) return
    isFullscreen = value
    terminal.classList.toggle('bridge-terminal--fullscreen', isFullscreen)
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

export type { BridgeCommand, BridgeOutputLine }
