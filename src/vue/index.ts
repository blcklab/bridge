import { freedom } from '@blcklab/freedom'
import { computed, defineComponent, h, nextTick, onBeforeUnmount, ref, watch, type PropType } from 'vue'
import { BridgeCLI as Engine, type BridgeCommand, type BridgeOutputLine, type BridgeState } from '../core/engine.js'
import { bridgeStyleVars, type BridgePosition, type BridgeTheme, type BridgeThemePreset } from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

function renderLine(line: BridgeOutputLine) {
  if (line.spans) {
    return h('div', { class: ['bridge-line', line.kind === 'logo' && 'bridge-line--logo'] }, line.spans.map((span) => h('span', { style: { color: span.color } }, span.text)))
  }
  return h('div', { class: 'bridge-line', style: { color: line.color } }, line.text)
}

export default defineComponent({
  name: 'BridgeCLI',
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

    type FreedomWindow = { destroy?: () => void } | null | undefined
    let freedomWindow: FreedomWindow = null

    const mountFreedomWindow = () => {
      if (!props.draggable || !terminalRef.value || freedomWindow) return
      freedomWindow = freedom.window(terminalRef.value) as FreedomWindow
    }

    const destroyFreedomWindow = () => {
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
      isFullscreen.value = false
      emit('update:open', false)
      emit('close')
    }

    const minimize = () => {
      if (!props.minimizable) return
      wasMinimized.value = true
      emit('update:open', false)
      emit('minimize')
    }

    const toggleFullscreen = () => {
      if (!props.fullscreenable) return
      isFullscreen.value = !isFullscreen.value
      emit('fullscreen-change', isFullscreen.value)
      nextTick(() => focusInput())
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
        destroyFreedomWindow()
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

    const positionClass = computed(() => props.position ? ['bridge-overlay--positioned', `bridge-position--${props.position}`] : [])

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
        h('div', { ref: terminalRef, class: ['bridge-terminal', isFullscreen.value && 'bridge-terminal--fullscreen'], role: 'dialog', 'aria-modal': 'true', 'aria-label': props.ariaLabel ?? `${props.name} terminal` }, [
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
