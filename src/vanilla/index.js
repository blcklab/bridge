/**
 * bridge – Vanilla JS adapter
 *
 * import { createBridge } from 'bridge/vanilla'
 *
 * const cli = createBridge({
 *   name: 'myapp',
 *   commands: [
 *     { name: 'greet', description: 'say hello', action: () => 'Hello!' }
 *   ],
 * })
 *
 * // Open/close programmatically
 * cli.open()
 * cli.close()
 *
 * // Write output programmatically
 * cli.engine.write('hello from outside')
 * cli.engine.writeError('something went wrong')
 */

import { BridgeCLI as Engine } from '../core/engine.js'

// Inject shared CSS once
let cssInjected = false
function injectCSS() {
  if (cssInjected || typeof document === 'undefined') return
  cssInjected = true

  const style = document.createElement('style')
  style.textContent = BRIDGE_CSS
  document.head.appendChild(style)
}

// ─── Render helpers ───────────────────────────────────────────────────────────

function renderLine(line) {
  const el = document.createElement('div')
  el.className = 'bridge-line'

  if (line.spans) {
    line.spans.forEach(({ text, color }) => {
      const span = document.createElement('span')
      span.style.color = color
      span.textContent = text
      el.appendChild(span)
    })
  } else {
    el.style.color = line.color || '#e5e5e5'
    el.textContent = line.text ?? ''
  }

  return el
}

function renderAll(container, lines) {
  container.innerHTML = ''
  lines.forEach((line) => container.appendChild(renderLine(line)))
}

// ─── Factory ──────────────────────────────────────────────────────────────────

export function createBridge({
  name = 'bridge',
  commands = [],
  colors = ['#8b5cf6', '#3b82f6', '#06b6d4'],
  theme = {},
  mountTo = document.body,
  hotkey = null, // e.g. '`' or 'F1' to toggle
} = {}) {
  injectCSS()

  let isOpen = false

  // ── DOM structure ───────────────────────────────────────────────────────────

  const overlay = document.createElement('div')
  overlay.className = 'bridge-overlay'
  overlay.style.display = 'none'

  const terminal = document.createElement('div')
  terminal.className = 'bridge-terminal'
  applyTheme(terminal, theme)

  // Title bar
  const titlebar = document.createElement('div')
  titlebar.className = 'bridge-titlebar'
  titlebar.innerHTML = `
    <div class="bridge-dots">
      <button class="bridge-dot dot-red" title="Close"></button>
      <span class="bridge-dot dot-yellow"></span>
      <span class="bridge-dot dot-green"></span>
    </div>
    <span class="bridge-title">${name} — terminal</span>
  `
  titlebar.querySelector('.dot-red').addEventListener('click', close)

  // Output
  const headersEl = document.createElement('div')
  headersEl.className = 'bridge-output'
  headersEl.style.borderBottom = '1px solid var(--bridge-border)'
  headersEl.style.maxHeight = '45%'
  headersEl.style.flexShrink = '0'

  const outputEl = document.createElement('div')
  outputEl.className = 'bridge-output'

  // Wrap both in a scroll container
  const scrollWrap = document.createElement('div')
  scrollWrap.style.cssText = 'flex:1;overflow-y:auto;display:flex;flex-direction:column;'
  scrollWrap.appendChild(headersEl)
  scrollWrap.appendChild(outputEl)

  // Input bar
  const inputbar = document.createElement('div')
  inputbar.className = 'bridge-inputbar'

  const promptEl = document.createElement('span')
  promptEl.className = 'bridge-prompt'

  const inputWrap = document.createElement('div')
  inputWrap.className = 'bridge-input-wrap'

  const inputEl = document.createElement('input')
  inputEl.className = 'bridge-input'
  inputEl.autocomplete = 'off'
  inputEl.spellcheck = false

  const ghostEl = document.createElement('span')
  ghostEl.className = 'bridge-ghost'
  ghostEl.style.display = 'none'

  inputWrap.appendChild(inputEl)
  inputWrap.appendChild(ghostEl)
  inputbar.appendChild(promptEl)
  inputbar.appendChild(inputWrap)

  terminal.appendChild(titlebar)
  terminal.appendChild(scrollWrap)
  terminal.appendChild(inputbar)
  overlay.appendChild(terminal)
  mountTo.appendChild(overlay)

  // ── Engine ──────────────────────────────────────────────────────────────────

  const engine = new Engine({
    name,
    commands,
    colors,
    onChange: (state) => {
      renderAll(headersEl, state.headers)
      renderAll(outputEl, state.output)
      promptEl.textContent = state.prompt

      // Sync input only if different (avoid cursor jump)
      if (inputEl.value !== state.input) {
        inputEl.value = state.input
      }

      // Ghost suggestion
      if (state.suggestion) {
        ghostEl.style.display = ''
        ghostEl.innerHTML =
          `<span style="color:transparent">${escHtml(state.input)}</span>` +
          escHtml(state.suggestion)
      } else {
        ghostEl.style.display = 'none'
      }

      // Scroll to bottom
      scrollWrap.scrollTop = scrollWrap.scrollHeight
    },
  })

  // ── Input events ─────────────────────────────────────────────────────────────

  inputEl.addEventListener('input', () => engine.setInput(inputEl.value))

  // ── Key handler ──────────────────────────────────────────────────────────────

  const onKey = async (e) => {
    // Hotkey toggle
    if (hotkey && e.key === hotkey) {
      isOpen ? close() : open()
      return
    }

    if (!isOpen) return

    if (e.key === 'Escape') { close(); return }

    if (e.key === 'Enter') {
      e.preventDefault()
      const cmd = engine.input
      engine.setInput('')
      inputEl.value = ''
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

  window.addEventListener('keydown', onKey)

  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close()
  })

  // ── Open / Close ─────────────────────────────────────────────────────────────

  function open() {
    if (isOpen) return
    isOpen = true
    overlay.style.display = 'flex'
    engine._boot()
    inputEl.focus()
  }

  function close() {
    if (!isOpen) return
    isOpen = false
    overlay.style.display = 'none'
  }

  function toggle() {
    isOpen ? close() : open()
  }

  function destroy() {
    window.removeEventListener('keydown', onKey)
    overlay.remove()
  }

  return { open, close, toggle, destroy, engine }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function applyTheme(el, theme) {
  el.style.setProperty('--bridge-bg', theme.bg ?? 'rgba(0,0,0,0.75)')
  el.style.setProperty('--bridge-border', theme.border ?? 'rgba(255,255,255,0.1)')
  el.style.setProperty('--bridge-prompt', theme.prompt ?? '#4ade80')
  el.style.setProperty('--bridge-font', theme.font ?? "'JetBrains Mono','Fira Code',monospace")
}

function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// ─── Inlined CSS ──────────────────────────────────────────────────────────────
// Inline so the vanilla bundle is truly zero-dep and self-contained.

const BRIDGE_CSS = `
.bridge-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);backdrop-filter:blur(4px);animation:bridge-fade-in .15s ease}
@keyframes bridge-fade-in{from{opacity:0}to{opacity:1}}
.bridge-terminal{position:relative;width:92%;max-width:56rem;height:36vh;min-height:280px;display:flex;flex-direction:column;border-radius:1rem;overflow:hidden;border:1px solid var(--bridge-border,rgba(255,255,255,.1));background:var(--bridge-bg,rgba(0,0,0,.75));backdrop-filter:blur(24px);box-shadow:0 24px 80px rgba(0,0,0,.8);font-family:var(--bridge-font,'JetBrains Mono','Fira Code',monospace);animation:bridge-slide-in .15s ease}
@keyframes bridge-slide-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
.bridge-titlebar{display:flex;align-items:center;gap:.5rem;padding:.6rem 1rem;border-bottom:1px solid var(--bridge-border,rgba(255,255,255,.1));flex-shrink:0}
.bridge-dots{display:flex;gap:6px}
.bridge-dot{display:inline-block;width:12px;height:12px;border-radius:50%;border:none;cursor:default;padding:0}
.dot-red{background:rgba(239,68,68,.8);cursor:pointer}
.dot-yellow{background:rgba(234,179,8,.8)}
.dot-green{background:rgba(74,222,128,.8)}
.bridge-title{margin-left:.5rem;font-size:.7rem;color:rgba(255,255,255,.35)}
.bridge-output{overflow-y:auto;padding:1.25rem 1.5rem;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent}
.bridge-output::-webkit-scrollbar{width:3px}
.bridge-output::-webkit-scrollbar-track{background:transparent}
.bridge-output::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:999px}
.bridge-line{white-space:pre;font-size:.8125rem;line-height:1.6;min-height:1.3em}
.bridge-inputbar{height:52px;display:flex;align-items:center;padding:0 1.5rem;gap:.75rem;border-top:1px solid var(--bridge-border,rgba(255,255,255,.1));flex-shrink:0}
.bridge-prompt{color:var(--bridge-prompt,#4ade80);font-size:.8125rem;white-space:nowrap;flex-shrink:0}
.bridge-input-wrap{position:relative;flex:1;display:flex;align-items:center}
.bridge-input{width:100%;background:transparent;color:#fff;font-family:inherit;font-size:.8125rem;border:none;outline:none;caret-color:#8b5cf6}
.bridge-ghost{position:absolute;left:0;top:50%;transform:translateY(-50%);font-size:.8125rem;color:rgba(255,255,255,.25);pointer-events:none;white-space:pre}
`
