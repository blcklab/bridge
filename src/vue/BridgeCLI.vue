<script setup lang="ts">
/**
 * bridge – Vue 3 component
 *
 * <BridgeCLI
 *   v-model:open="showCli"
 *   name="myapp"
 *   :commands="[{ name: 'greet', description: 'say hello', action: () => 'Hello!' }]"
 *   :colors="['#8b5cf6', '#3b82f6', '#06b6d4']"
 * />
 */

import {
  ref,
  shallowRef,
  watch,
  computed,
  onBeforeUnmount,
  nextTick
} from 'vue'
import { BridgeCLI } from '../core/engine.js'

import { freedom } from '@blcklab/freedom'
import type { FreedomWindow } from '@blcklab/freedom'

const root = ref<HTMLElement | null>(null)

let windowInstance: FreedomWindow | null = null

function destroyFreedomWindow() {
  windowInstance?.destroy()
  windowInstance = null
}



// ─── Props / emits ────────────────────────────────────────────────────────────

const props = defineProps({
  open: { type: Boolean, default: false },
  name: { type: String, default: 'bridge' },
  commands: { type: Array, default: () => [] },
  colors: {
    type: Array,
    default: () => ['#8b5cf6', '#3b82f6', '#06b6d4'],
  },
  theme: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:open'])

// ─── Engine ───────────────────────────────────────────────────────────────────

// const state = shallowRef(null)

// const engine = new BridgeCLI({
//   name: props.name,
//   commands: props.commands,
//   colors: props.colors,
//   onChange: (s) => {
//     state.value = { ...s }
//   },
// })

const state = shallowRef(null)

const engine = new BridgeCLI({
  name: props.name,
  commands: props.commands,
  colors: props.colors,
  onChange: (stateSnapshot) => {
    state.value = stateSnapshot
  },
})

// Force initial state
state.value = engine.getState()

// ─── Expose for parent refs ───────────────────────────────────────────────────

defineExpose({ engine })

// ─── Computed from state ──────────────────────────────────────────────────────

const headers = computed(() => state.value?.headers ?? [])
const output  = computed(() => state.value?.output ?? [])
const prompt  = computed(() => state.value?.prompt ?? '')
const suggestion = computed(() => state.value?.suggestion ?? '')
const localInput = computed({
  get: () => state.value?.input ?? '',
  set: (v) => engine.setInput(v),
})

// ─── Scroll to bottom on output change ───────────────────────────────────────

const scrollEl = ref(null)
watch(output, async () => {
  await nextTick()
  if (scrollEl.value) {
    scrollEl.value.scrollTop = scrollEl.value.scrollHeight
  }
})

// ─── Key handler ─────────────────────────────────────────────────────────────

const onKey = async (e) => {
  if (!props.open) return

  if (e.key === 'Escape') {
    emit('update:open', false)
    return
  }

  if (e.key === 'Enter') {
    const cmd = engine.input
    engine.setInput('')
    await engine.run(cmd)
    return
  }

  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    engine.navigateHistory(e.key === 'ArrowUp' ? 'up' : 'down')
    return
  }

  if (e.key === 'Tab') {
    e.preventDefault()
    engine.autocomplete()
  }
}

watch(
  () => props.open,
  (v) => {
    if (typeof window === 'undefined') return

    if (v) {
      window.addEventListener('keydown', onKey)
      engine._boot()
    } else {
      window.removeEventListener('keydown', onKey)
    }
  },
  { immediate: true }
)

watch(
  () => props.open,
  async (open) => {
    if (!open) {
      destroyFreedomWindow()
      return
    }

    await nextTick()

    if (!root.value || windowInstance) return

    windowInstance = freedom.window(root.value, {
      dragHandle: '.bridge-titlebar',
      bounds: 'viewport',
      minWidth: 280,
      minHeight: 180,
    })
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKey)
  }
  destroyFreedomWindow()
})

// ─── Theme ────────────────────────────────────────────────────────────────────

const themeVars = computed(() => ({
  '--bridge-bg': props.theme.bg ?? 'rgba(0,0,0,0.75)',
  '--bridge-border': props.theme.border ?? 'rgba(255,255,255,0.1)',
  '--bridge-prompt': props.theme.prompt ?? '#4ade80',
  '--bridge-font': props.theme.font ?? "'JetBrains Mono', 'Fira Code', monospace",
}))
</script>

<template>
  <Teleport to="body"  >
    <Transition name="bridge-fade">
      <div
        v-if="open"
        class="bridge-overlay"  
   
      >
        <div class="bridge-terminal" :style="themeVars" ref="root" >

          <!-- ── Title bar ── -->
          <div class="bridge-titlebar">
            <div class="bridge-dots">
              <button
                class="bridge-dot dot-red"
                @pointerdown.stop
                @click="$emit('update:open', false)"
                title="Close"
              />
              <span class="bridge-dot dot-yellow" />
              <span class="bridge-dot dot-green" />
            </div>
            <span class="bridge-title">{{ name }} — terminal</span>
            <span class="bridge-spacer" />
          </div>

          <!-- ── Output ── -->
          <div ref="scrollEl" class="bridge-output">

            <!-- Logo + welcome (headers) -->
            <div
              v-for="(line, i) in headers"
              :key="`h-${i}`"
              class="bridge-line"
            >
              <template v-if="line.spans">
                <span
                  v-for="(c, j) in line.spans"
                  :key="j"
                  :style="{ color: c.color }"
                >{{ c.text }}</span>
              </template>
              <span v-else :style="{ color: line.color || '#e5e5e5' }">{{ line.text }}</span>
            </div>

            <!-- Command output -->
            <div
              v-for="(line, i) in output"
              :key="`o-${i}`"
              class="bridge-line"
            >
              <template v-if="line.spans">
                <span
                  v-for="(c, j) in line.spans"
                  :key="j"
                  :style="{ color: c.color }"
                >{{ c.text }}</span>
              </template>
              <span v-else :style="{ color: line.color || '#e5e5e5' }">{{ line.text }}</span>
            </div>

          </div>

          <!-- ── Input bar ── -->
          <div class="bridge-inputbar">
            <span class="bridge-prompt">{{ prompt }}</span>

            <div class="bridge-input-wrap">
              <input
                v-model="localInput"
                class="bridge-input"
                autocomplete="off"
                spellcheck="false"
                autofocus
                @keydown.enter.prevent
              />
              <!-- Ghost autocomplete -->
              <span v-if="suggestion" class="bridge-ghost">
                <span class="bridge-ghost-typed">{{ localInput }}</span>{{ suggestion }}
              </span>
            </div>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ── Layout ── */
.bridge-overlay {
  position: fixed;
  inset: 0;
  /* z-index: 9999; */
  display: flex;
  align-items: center;
  justify-content: center;
  /* background: rgba(0, 0, 0, 0.45); */
  /* backdrop-filter: blur(4px); */
}

.bridge-terminal {
  position: relative;
  width: 92%;
  /* max-width: 56rem; */
  height: 36vh;
  min-height: 280px;
  display: flex;
  flex-direction: column;
  border-radius: 1rem;
  overflow: hidden;
  border: 1px solid var(--bridge-border);
  background: var(--bridge-bg);
  backdrop-filter: blur(24px);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.8);
  font-family: var(--bridge-font);
}

/* ── Title bar ── */
.bridge-titlebar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  border-bottom: 1px solid var(--bridge-border);
  flex-shrink: 0;
}

.bridge-dots { display: flex; gap: 6px; }

.bridge-dot {
  display: block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  cursor: default;
}

.dot-red    { background: rgba(239,68,68,.8);  cursor: pointer; }
.dot-yellow { background: rgba(234,179,8,.8); }
.dot-green  { background: rgba(74,222,128,.8); }

.bridge-title {
  margin-left: 0.5rem;
  font-size: 0.7rem;
  color: rgba(255,255,255,.35);
}

.bridge-spacer { flex: 1; }

/* ── Output ── */
.bridge-output {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,.15) transparent;
}

.bridge-output::-webkit-scrollbar { width: 3px; }
.bridge-output::-webkit-scrollbar-track { background: transparent; }
.bridge-output::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,.12);
  border-radius: 999px;
}

.bridge-line {
  white-space: pre;
  font-size: 0.8125rem;
  line-height: 1.6;
  min-height: 1.3em;
}

/* ── Input bar ── */
.bridge-inputbar {
  height: 52px;
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  gap: 0.75rem;
  border-top: 1px solid var(--bridge-border);
  flex-shrink: 0;
}

.bridge-prompt {
  color: var(--bridge-prompt);
  font-size: 0.8125rem;
  white-space: nowrap;
  flex-shrink: 0;
}

.bridge-input-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.bridge-input {
  width: 100%;
  background: transparent;
  color: #fff;
  font-family: inherit;
  font-size: 0.8125rem;
  border: none;
  outline: none;
  caret-color: #8b5cf6;
}

.bridge-ghost {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8125rem;
  color: rgba(255,255,255,.25);
  pointer-events: none;
  white-space: pre;
}

.bridge-ghost-typed { color: transparent; }

/* ── Transition ── */
.bridge-fade-enter-active,
.bridge-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.bridge-fade-enter-from,
.bridge-fade-leave-to {
  opacity: 0;
  transform: scale(0.97);
}
</style>
