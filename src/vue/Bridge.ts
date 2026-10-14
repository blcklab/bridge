import { freedom } from '@blcklab/freedom'
import { computed, defineComponent, h, nextTick, onBeforeUnmount, ref, watch, type PropType } from 'vue'
import { BridgeEngine as Engine, type BridgeCommand, type BridgeOutputLine, type BridgeState } from '../core/engine.js'
import { bridgeStyleVars, type BridgePosition, type BridgeTheme, type BridgeThemePreset } from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

function renderLine(line: BridgeOutputLine) {
  const classes = [
    'bridge-line',
    line.kind === 'logo' && 'bridge-line--logo',
    line.kind === 'command' && 'bridge-line--command',
  ]

  if (line.spans) {
    return h('div', { class: classes }, line.spans.map((span) => h('span', { style: { color: span.color } }, span.text)))
  }

  return h('div', {
    class: classes,
    style: { color: line.kind === 'command' ? 'var(--bridge-command-text, var(--bridge-text))' : line.color },
  }, line.text)
}

export default defineComponent({
  name: 'Bridge',
  props: {
    open: { type: Boolean, default: false },
    name: { type: String, default: 'bridge' },
    commands: { type: Array as PropType<BridgeCommand[]>, default: () => [] },
    colors: { type: Array as PropType<string[]>, default: () => ['#8b5cf6', '#3b82f6', '#06b6d4'] },
    theme: { type: Object as PropType<BridgeTheme>, default: () => ({}) },
    themePreset: { type: String as PropType<BridgeThemePreset>, default: 'night' },
    width: String,
    zIndex: { type: [String, Number] as PropType<string | number>, default: 50 },
    caretColor: String,
    transparency: [String, Number] as PropType<string | number>,
    position: { type: String as PropType<BridgePosition>, default: 'center' },
    autoClose: { type: Boolean, default: false },
    overlay: { type: Boolean, default: false },
    autoFocus: { type: Boolean, default: true },
    minimizable: { type: Boolean, default: true },
    fullscreenable: { type: Boolean, default: true },
    prompt: { type: [String, Function] as PropType<string | ((cli: Engine) => string)>, default: undefined },
    welcome: { type: [String, Object, Array] as PropType<string | BridgeOutputLine | Array<string | BridgeOutputLine>>, default: undefined },
    showWelcome: { type: Boolean, default: true },
    maxHistory: Number,
    maxOutput: Number,
    ariaLabel: String,
    draggable: { type: Boolean, default: true },
  },
  emits: ['update:open', 'close', 'minimize', 'fullscreen-change'],
  setup(props, { emit, slots, expose }) {
    injectBridgeStyles()
    const state = ref<BridgeState | null>(null)
    const inputRef = ref<HTMLInputElement | null>(null)
    const outputRef = ref<HTMLDivElement | null>(null)
    const terminalRef = ref<HTMLElement | null>(null)
    const isReady = ref(false)
    const isFullscreen = ref(false)
    const wasMinimized = ref(false)
    let revealFrame = 0
    let revealInnerFrame = 0
    let focusFrame = 0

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
    let freedomWindow: FreedomWindow = null
    let savedGeometry: BridgeWindowGeometry | null = null

    const getTitlebarHeight = () => terminalRef.value?.querySelector<HTMLElement>('.bridge-titlebar')?.getBoundingClientRect().height || 44

    const getViewportGap = () => (typeof window === 'undefined' ? 16 : window.innerWidth <= 640 ? 12 : 16)

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

    const getInitialFreedomSize = (): BridgeWindowSize => {
      const gap = getViewportGap()
      const rect = terminalRef.value?.getBoundingClientRect()
      const fallbackWidth = Math.min(896, Math.max(280, typeof window === 'undefined' ? 896 : window.innerWidth - gap * 2))
      const fallbackHeight = Math.min(576, Math.max(getTitlebarHeight(), typeof window === 'undefined' ? 576 : window.innerHeight - gap * 2))
      const width = rect?.width || fallbackWidth
      const height = rect?.height || fallbackHeight

      if (typeof window === 'undefined') return { width: Math.round(width), height: Math.round(height) }

      return {
        width: Math.round(clamp(width, 260, window.innerWidth - gap * 2)),
        height: Math.round(clamp(height, getTitlebarHeight(), window.innerHeight - gap * 2)),
      }
    }

    const resolveFreedomInitialPosition = (size: BridgeWindowSize): BridgeWindowPosition => {
      const preset = props.position || 'center'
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
    }

    const createFreedomOptions = () => {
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

    const applyPositionPreset = () => {
      if (!freedomWindow || isFullscreen.value) return
      const size = freedomWindow.getSize?.() ?? getInitialFreedomSize()
      freedomWindow.setPosition?.(resolveFreedomInitialPosition(size))
    }

    const saveGeometry = () => {
      const position = freedomWindow?.getPosition?.()
      const size = freedomWindow?.getSize?.()
      if (!position || !size) return
      savedGeometry = { position: { ...position }, size: { ...size } }
    }

    const restoreGeometry = () => {
      if (!freedomWindow || !savedGeometry) return
      freedomWindow.setPosition?.(savedGeometry.position)
      freedomWindow.setSize?.(savedGeometry.size)
    }

    const collapseToHeader = () => {
      const size = freedomWindow?.getSize?.()
      if (!size) return
      freedomWindow?.setSize?.({ width: size.width, height: getTitlebarHeight() })
    }

    const mountFreedomWindow = () => {
      if (!props.draggable || !terminalRef.value || freedomWindow) return
      freedomWindow = freedom.window(terminalRef.value, createFreedomOptions()) as FreedomWindow
      restoreGeometry()
    }

    const destroyFreedomWindow = (save = true) => {
      if (save) saveGeometry()
      freedomWindow?.destroy?.()
      freedomWindow = null
    }

    const focusInput = () => {
      if (!props.autoFocus || !inputRef.value) return
      if (focusFrame) cancelAnimationFrame(focusFrame)
      focusFrame = requestAnimationFrame(() => inputRef.value?.focus({ preventScroll: true }))
    }

    const revealWhenStable = () => {
      if (revealFrame) cancelAnimationFrame(revealFrame)
      if (revealInnerFrame) cancelAnimationFrame(revealInnerFrame)

      revealFrame = requestAnimationFrame(() => {
        mountFreedomWindow()
        revealInnerFrame = requestAnimationFrame(() => {
          if (!props.open) return
          isReady.value = true
          focusInput()
        })
      })
    }

    const engine = new Engine({ onChange: (snapshot) => (state.value = snapshot) })

    expose({ engine })

    const close = () => {
      wasMinimized.value = false
      saveGeometry()
      isFullscreen.value = false
      emit('update:open', false)
      emit('close')
    }

    const minimize = () => {
      if (!props.minimizable) return
      saveGeometry()
      collapseToHeader()
      wasMinimized.value = true
      emit('update:open', false)
      emit('minimize')
    }

    const toggleFullscreen = () => {
      if (!props.fullscreenable) return
      const next = !isFullscreen.value
      if (next) saveGeometry()
      isFullscreen.value = next
      emit('fullscreen-change', isFullscreen.value)
      nextTick(() => {
        if (!isFullscreen.value) restoreGeometry()
        focusInput()
      })
    }

    const updateEngine = () => {
      engine.setOptions({
        name: props.name,
        commands: props.commands,
        colors: props.colors,
        prompt: props.prompt,
        welcome: props.welcome,
        showWelcome: props.showWelcome,
        maxHistory: props.maxHistory,
        maxOutput: props.maxOutput,
      })
    }

    watch(() => [props.name, props.commands, props.colors, props.prompt, props.welcome, props.showWelcome, props.maxHistory, props.maxOutput], updateEngine, { immediate: true, deep: true })

    watch(() => props.open, async (open) => {
      isReady.value = false
      if (!open) {
        if (revealFrame) cancelAnimationFrame(revealFrame)
        if (revealInnerFrame) cancelAnimationFrame(revealInnerFrame)
        if (focusFrame) cancelAnimationFrame(focusFrame)
        destroyFreedomWindow(!wasMinimized.value)
        return
      }
      if (wasMinimized.value) {
        wasMinimized.value = false
      } else {
        engine.boot()
      }
      await nextTick()
      revealWhenStable()
    }, { immediate: true })

    watch(() => props.draggable, async () => {
      isReady.value = false
      destroyFreedomWindow()
      if (!props.open) return
      await nextTick()
      revealWhenStable()
    })

    watch(() => props.position, async () => {
      savedGeometry = null
      if (!props.open) return
      await nextTick()
      applyPositionPreset()
    })

    watch(state, async () => {
      await nextTick()
      if (outputRef.value) outputRef.value.scrollTop = outputRef.value.scrollHeight
    }, { deep: true })

    const onKeyDown = async (event: KeyboardEvent) => {
      if (!props.open) return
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

    if (typeof window !== 'undefined') window.addEventListener('keydown', onKeyDown)
    onBeforeUnmount(() => {
      if (revealFrame) cancelAnimationFrame(revealFrame)
      if (revealInnerFrame) cancelAnimationFrame(revealInnerFrame)
      if (focusFrame) cancelAnimationFrame(focusFrame)
      destroyFreedomWindow()
      if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown)
    })

    const positionClass = computed(() => [
      'bridge-overlay--positioned',
      (props.overlay || props.autoClose) && 'bridge-overlay--interactive',
      !props.draggable && 'bridge-overlay--layout',
      !props.draggable && props.position && `bridge-position--${props.position}`,
    ])

    const styleVars = computed(() => bridgeStyleVars({
      theme: props.theme,
      themePreset: props.themePreset,
      width: props.width,
      zIndex: props.zIndex,
      caretColor: props.caretColor,
      transparency: props.transparency,
      position: props.position,
    }))

    return () => {
      if (!props.open || !state.value) return null
      const ctx = { state: state.value, engine, close, minimize, toggleFullscreen, fullscreen: isFullscreen.value }
      const lines = [...state.value.headers, ...state.value.output]

      return h('div', { class: ['bridge-overlay', positionClass.value, props.overlay && 'bridge-overlay--visible', isReady.value && 'bridge-overlay--ready'], style: styleVars.value, onClick: (event: MouseEvent) => props.autoClose && event.target === event.currentTarget && close() }, [
        h('div', { ref: terminalRef, class: ['bridge-terminal', props.draggable && 'bridge-terminal--freedom', isFullscreen.value && 'bridge-terminal--fullscreen'], role: 'dialog', 'aria-modal': 'true', 'aria-label': props.ariaLabel ?? `${props.name} terminal` }, [
          slots.titlebar?.(ctx) ?? h('div', { class: 'bridge-titlebar' }, [
            h('div', { class: 'bridge-dots' }, slots.controls?.(ctx) ?? [
              h('button', { class: 'bridge-dot bridge-dot--close', type: 'button', 'aria-label': 'Close terminal', onClick: close }),
              h('button', { class: 'bridge-dot bridge-dot--minimize', type: 'button', 'aria-label': 'Minimize terminal', onClick: minimize }),
              h('button', { class: 'bridge-dot bridge-dot--maximize', type: 'button', 'aria-label': isFullscreen.value ? 'Exit fullscreen' : 'Enter fullscreen', onClick: toggleFullscreen }),
            ]),
            h('span', { class: 'bridge-title' }, `${props.name} terminal`),
          ]),
          h('div', { ref: outputRef, class: 'bridge-output', role: 'log', 'aria-live': 'polite' }, slots.output?.(ctx) ?? lines.map((line, index) => slots.line?.({ ...ctx, line, index }) ?? renderLine(line))),
          slots.inputbar?.(ctx) ?? h('div', { class: 'bridge-inputbar' }, [
            h('span', { class: 'bridge-prompt' }, state.value.prompt),
            h('div', { class: 'bridge-input-wrap' }, [
              h('span', { class: 'bridge-ghost', 'aria-hidden': 'true' }, state.value.suggestion ? `${' '.repeat(state.value.input.length)}${state.value.suggestion}` : ''),
              h('input', {
                ref: inputRef,
                class: 'bridge-input',
                'aria-label': 'Terminal command',
                autocomplete: 'off',
                spellcheck: false,
                value: state.value.input,
                onInput: (event: Event) => engine.setInput((event.target as HTMLInputElement).value),
              }),
            ]),
          ]),
        ]),
      ])
    }
  },
})

export type { BridgeCommand, BridgeOutputLine, BridgeState }
