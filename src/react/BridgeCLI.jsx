/**
 * bridge – React component
 *
 * import { BridgeCLI } from 'bridge/react'
 *
 * <BridgeCLI
 *   open={showCli}
 *   onClose={() => setShowCli(false)}
 *   name="myapp"
 *   commands={[{ name: 'greet', description: 'say hello', action: () => 'Hello!' }]}
 *   colors={['#8b5cf6', '#3b82f6', '#06b6d4']}
 * />
 */

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react'
import { BridgeCLI as Engine } from '../core/engine.js'
import './bridge.css'

// ─── Line renderer ────────────────────────────────────────────────────────────

function OutputLine({ line, index }) {
  if (line.spans) {
    return (
      <div key={index} className="bridge-line">
        {line.spans.map((c, j) => (
          <span key={j} style={{ color: c.color }}>
            {c.text}
          </span>
        ))}
      </div>
    )
  }
  return (
    <div className="bridge-line" style={{ color: line.color || '#e5e5e5' }}>
      {line.text}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BridgeCLI({
  open = false,
  onClose,
  name = 'bridge',
  commands = [],
  colors = ['#8b5cf6', '#3b82f6', '#06b6d4'],
  theme = {},
  engineRef,
}) {
  const [state, setState] = useState(null)
  const scrollRef = useRef(null)
  const inputRef  = useRef(null)

  // ── Engine (singleton per mount) ────────────────────────────────────────────

  const engine = useMemo(
    () =>
      new Engine({
        name,
        commands,
        colors,
        onChange: (s) => setState({ ...s }),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  // Expose engine via ref
  useEffect(() => {
    if (engineRef) engineRef.current = engine
  }, [engine, engineRef])

  // ── Open/close ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (open) {
      engine._boot()
      inputRef.current?.focus()
    }
  }, [open, engine])

  // ── Scroll to bottom ────────────────────────────────────────────────────────

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [state?.output])

  // ── Key handler ─────────────────────────────────────────────────────────────

  const onKey = useCallback(
    async (e) => {
      if (!open) return

      if (e.key === 'Escape') {
        onClose?.()
        return
      }

      if (e.key === 'Enter') {
        e.preventDefault()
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
    },
    [open, engine, onClose]
  )

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onKey])

  // ── Theme vars ──────────────────────────────────────────────────────────────

  const themeVars = {
    '--bridge-bg': theme.bg ?? 'rgba(0,0,0,0.75)',
    '--bridge-border': theme.border ?? 'rgba(255,255,255,0.1)',
    '--bridge-prompt': theme.prompt ?? '#4ade80',
    '--bridge-font': theme.font ?? "'JetBrains Mono', 'Fira Code', monospace",
  }

  if (!open || !state) return null

  const { headers, output, prompt, suggestion } = state

  return (
    <div className="bridge-overlay" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="bridge-terminal" style={themeVars}>

        {/* Title bar */}
        <div className="bridge-titlebar">
          <div className="bridge-dots">
            <button className="bridge-dot dot-red" onClick={onClose} title="Close" />
            <span className="bridge-dot dot-yellow" />
            <span className="bridge-dot dot-green" />
          </div>
          <span className="bridge-title">{name} — terminal</span>
        </div>

        {/* Output */}
        <div ref={scrollRef} className="bridge-output">
          {headers.map((line, i) => <OutputLine key={`h-${i}`} line={line} />)}
          {output.map((line, i)  => <OutputLine key={`o-${i}`} line={line} />)}
        </div>

        {/* Input bar */}
        <div className="bridge-inputbar">
          <span className="bridge-prompt">{prompt}</span>

          <div className="bridge-input-wrap">
            <input
              ref={inputRef}
              className="bridge-input"
              autoComplete="off"
              spellCheck={false}
              autoFocus
              value={state.input}
              onChange={(e) => engine.setInput(e.target.value)}
            />
            {suggestion && (
              <span className="bridge-ghost">
                <span className="bridge-ghost-typed">{state.input}</span>
                {suggestion}
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default BridgeCLI
