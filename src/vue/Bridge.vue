<script setup lang="ts">
import { freedom } from '@blcklab/freedom'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  BridgeEngine as Engine,
  type BridgeCommand,
  type BridgeOutputLine,
  type BridgeState,
} from '../core/engine.js'
import {
  bridgeStyleVars,
  type BridgePosition,
  type BridgeTheme,
  type BridgeThemePreset,
} from '../core/theme.js'
import { injectBridgeStyles } from '../style.js'

injectBridgeStyles()

type BridgeWelcome = string | BridgeOutputLine | Array<string | BridgeOutputLine>

const props = withDefaults(
  defineProps<{
    open?: boolean
    name?: string
    commands?: BridgeCommand[]
    colors?: string[]
    theme?: BridgeTheme
    themePreset?: BridgeThemePreset
    width?: string
    zIndex?: number | string
    caretColor?: string
    transparency?: number | string
    position?: BridgePosition
    autoClose?: boolean
    overlay?: boolean
    autoFocus?: boolean
    minimizable?: boolean
    fullscreenable?: boolean
    prompt?: string | ((cli: Engine) => string)
    welcome?: BridgeWelcome
    showWelcome?: boolean
    maxHistory?: number
    maxOutput?: number
    ariaLabel?: string
    draggable?: boolean
  }>(),
  {
    open: false,
    name: 'bridge',
    commands: () => [],
    colors: () => ['#8b5cf6', '#3b82f6', '#06b6d4'],
    theme: () => ({}),
    themePreset: 'night',
    position: 'center',
    zIndex: 50,
    showWelcome: true,
    draggable: true,
    autoClose: false,
    overlay: false,
    autoFocus: true,
    minimizable: true,
    fullscreenable: true,
  }
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  close: []
  minimize: []
  'fullscreen-change': [value: boolean]
}>()

const state = ref<BridgeState | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const outputRef = ref<HTMLDivElement | null>(null)
const win = ref<HTMLElement | null>(null)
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

function getTitlebarHeight() {
  return win.value?.querySelector<HTMLElement>('.bridge-titlebar')?.getBoundingClientRect().height || 44
}

function getViewportGap() {
  if (typeof window === 'undefined') return 16
  return window.innerWidth <= 640 ? 12 : 16
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function getInitialFreedomSize() {
  const gap = getViewportGap()
  const rect = win.value?.getBoundingClientRect()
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
}

function resolveFreedomInitialPosition(size: BridgeWindowSize): BridgeWindowPosition {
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

function applyPositionPreset() {
  if (!freedomWindow || isFullscreen.value) return
  const size = freedomWindow.getSize?.() ?? getInitialFreedomSize()
  freedomWindow.setPosition?.(resolveFreedomInitialPosition(size))
}

function mountFreedomWindow() {
  if (!props.draggable || !win.value || freedomWindow) return
  freedomWindow = freedom.window(win.value, createFreedomOptions()) as FreedomWindow
  restoreGeometry()
}

function destroyFreedomWindow(save = true) {
  if (save) saveGeometry()
  freedomWindow?.destroy?.()
  freedomWindow = null
}

function focusInput() {
  if (!props.autoFocus || !inputRef.value) return
  if (focusFrame) cancelAnimationFrame(focusFrame)
  focusFrame = requestAnimationFrame(() => inputRef.value?.focus({ preventScroll: true }))
}

function revealWhenStable() {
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

const engine = new Engine({
  onChange: (snapshot) => {
    state.value = snapshot
  },
})

defineExpose({ engine })

const lines = computed(() => {
  if (!state.value) return []
  return [...state.value.headers, ...state.value.output]
})

const ghostText = computed(() => {
  if (!state.value?.suggestion) return ''
  return `${' '.repeat(state.value.input.length)}${state.value.suggestion}`
})

const positionClass = computed(() => [
  'bridge-overlay--positioned',
  (props.overlay || props.autoClose) && 'bridge-overlay--interactive',
  !props.draggable && 'bridge-overlay--layout',
  !props.draggable && props.position && `bridge-position--${props.position}`,
])

const styleVars = computed(() =>
  bridgeStyleVars({
    theme: props.theme,
    themePreset: props.themePreset,
    width: props.width,
    zIndex: props.zIndex,
    caretColor: props.caretColor,
    transparency: props.transparency,
    position: props.position,
  })
)

function close() {
  wasMinimized.value = false
  saveGeometry()
  isFullscreen.value = false
  emit('update:open', false)
  emit('close')
}

function minimize() {
  if (!props.minimizable) return
  saveGeometry()
  collapseToHeader()
  wasMinimized.value = true
  emit('update:open', false)
  emit('minimize')
}

function toggleFullscreen() {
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

function updateEngine() {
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

watch(
  () => [
    props.name,
    props.commands,
    props.colors,
    props.prompt,
    props.welcome,
    props.showWelcome,
    props.maxHistory,
    props.maxOutput,
  ],
  updateEngine,
  { immediate: true, deep: true }
)

watch(
  () => props.open,
  async (open) => {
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
  },
  { immediate: true }
)

watch(
  () => props.draggable,
  async () => {
    isReady.value = false
    destroyFreedomWindow()
    if (!props.open) return
    await nextTick()
    revealWhenStable()
  }
)

watch(
  () => props.position,
  async () => {
    savedGeometry = null
    if (!props.open) return
    await nextTick()
    applyPositionPreset()
  }
)

watch(
  state,
  async () => {
    await nextTick()
    if (outputRef.value) {
      outputRef.value.scrollTop = outputRef.value.scrollHeight
    }
  },
  { deep: true }
)

async function onKeyDown(event: KeyboardEvent) {
  if (!props.open) return

  if (event.key === 'Escape') {
    close()
    return
  }

  if (event.key === 'Enter') {
    event.preventDefault()
    const command = engine.input
    engine.setInput('')
    await engine.run(command)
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

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', onKeyDown)
}

onBeforeUnmount(() => {
  if (revealFrame) cancelAnimationFrame(revealFrame)
  if (revealInnerFrame) cancelAnimationFrame(revealInnerFrame)
  if (focusFrame) cancelAnimationFrame(focusFrame)
  destroyFreedomWindow()

  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeyDown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open && state"
      :class="['bridge-overlay', positionClass, overlay && 'bridge-overlay--visible', isReady && 'bridge-overlay--ready']"
      :style="styleVars"
      @click.self="autoClose && close()"
    >
      <div
        ref="win"
        class="bridge-terminal"
        :class="{ 'bridge-terminal--fullscreen': isFullscreen, 'bridge-terminal--freedom': draggable }"
        role="dialog"
        aria-modal="true"
        :aria-label="ariaLabel ?? `${name} terminal`"
      >
        <slot name="titlebar" :state="state" :engine="engine" :close="close" :minimize="minimize" :toggle-fullscreen="toggleFullscreen" :fullscreen="isFullscreen">
          <div class="bridge-titlebar">
            <div class="bridge-dots">
              <slot name="controls" :state="state" :engine="engine" :close="close" :minimize="minimize" :toggle-fullscreen="toggleFullscreen" :fullscreen="isFullscreen">
                <button
                  class="bridge-dot bridge-dot--close"
                  type="button"
                  aria-label="Close terminal"
                  @click="close"
                />
                <button
                  class="bridge-dot bridge-dot--minimize"
                  type="button"
                  aria-label="Minimize terminal"
                  @click="minimize"
                />
                <button
                  class="bridge-dot bridge-dot--maximize"
                  type="button"
                  :aria-label="isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'"
                  @click="toggleFullscreen"
                />
              </slot>
            </div>

            <span class="bridge-title">{{ name }} terminal</span>
          </div>
        </slot>

        <div ref="outputRef" class="bridge-output" role="log" aria-live="polite">
          <slot
            name="output"
            :state="state"
            :headers="state.headers"
            :output="state.output"
            :engine="engine"
            :close="close"
          >
            <template v-for="(line, index) in lines" :key="index">
              <slot
                name="line"
                :line="line"
                :index="index"
                :state="state"
                :engine="engine"
                :close="close"
              >
                <div
                  v-if="line.spans"
                  class="bridge-line"
                  :class="{ 'bridge-line--logo': line.kind === 'logo', 'bridge-line--command': line.kind === 'command' }"
                >
                  <span
                    v-for="(span, spanIndex) in line.spans"
                    :key="spanIndex"
                    :style="{ color: span.color }"
                  >{{ span.text }}</span>
                </div>

                <div
                  v-else
                  class="bridge-line"
                  :class="{ 'bridge-line--command': line.kind === 'command' }"
                  :style="{ color: line.kind === 'command' ? 'var(--bridge-command-text, var(--bridge-text))' : (line.color || 'var(--bridge-text)') }"
                >
                  {{ line.text ?? '' }}
                </div>
              </slot>
            </template>
          </slot>
        </div>

        <slot name="inputbar" :state="state" :engine="engine" :close="close">
          <div class="bridge-inputbar">
            <span class="bridge-prompt">{{ state.prompt }}</span>

            <div class="bridge-input-wrap">
              <span class="bridge-ghost" aria-hidden="true">{{ ghostText }}</span>

              <input
                ref="inputRef"
                class="bridge-input"
                aria-label="Terminal command"
                autocomplete="off"
                spellcheck="false"
                :value="state.input"
                @input="engine.setInput(($event.target as HTMLInputElement).value)"
              />
            </div>
          </div>
        </slot>
      </div>
    </div>
  </Teleport>
</template>
