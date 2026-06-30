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

type FreedomWindow = { destroy?: () => void } | null | undefined
let freedomWindow: FreedomWindow = null

function mountFreedomWindow() {
  if (!props.draggable || !win.value || freedomWindow) return
  freedomWindow = freedom.window(win.value) as FreedomWindow
}

function destroyFreedomWindow() {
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

const positionClass = computed(() =>
  props.position ? ['bridge-overlay--positioned', `bridge-position--${props.position}`] : []
)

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
  isFullscreen.value = false
  emit('update:open', false)
  emit('close')
}

function minimize() {
  if (!props.minimizable) return
  wasMinimized.value = true
  emit('update:open', false)
  emit('minimize')
}

function toggleFullscreen() {
  if (!props.fullscreenable) return
  isFullscreen.value = !isFullscreen.value
  emit('fullscreen-change', isFullscreen.value)
  nextTick(() => focusInput())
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
        :class="{ 'bridge-terminal--fullscreen': isFullscreen }"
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
                  :class="{ 'bridge-line--logo': line.kind === 'logo' }"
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
                  :style="{ color: line.color || 'var(--bridge-text)' }"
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
