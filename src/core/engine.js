/**
 * bridge - core CLI engine (framework-agnostic)
 * All state lives here. Framework adapters wrap this.
 */

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ─── ASCII Logo ───────────────────────────────────────────────────────────────

const FONT = {
  A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '],
  C: [' ██████', '██     ', '██     ', '██     ', ' ██████'],
  D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '],
  E: ['███████', '██     ', '█████  ', '██     ', '███████'],
  F: ['███████', '██     ', '█████  ', '██     ', '██     '],
  G: [' █████ ', '██     ', '██  ███', '██   ██', ' █████ '],
  H: ['██   ██', '██   ██', '███████', '██   ██', '██   ██'],
  I: ['███████', '  ██   ', '  ██   ', '  ██   ', '███████'],
  J: [' ██████', '     ██', '     ██', '██   ██', ' █████ '],
  K: ['██  ██ ', '██ ██  ', '████   ', '██ ██  ', '██  ██ '],
  L: ['██      ', '██      ', '██      ', '██      ', '███████'],
  M: ['███   ███', '████ ████', '██ ███ ██', '██     ██', '██     ██'],
  N: ['██   ██', '███  ██', '██ █ ██', '██  ███', '██   ██'],
  O: [' █████ ', '██   ██', '██   ██', '██   ██', ' █████ '],
  P: ['██████ ', '██   ██', '██████ ', '██     ', '██     '],
  Q: [' █████ ', '██   ██', '██   ██', '██  ██ ', ' ██████'],
  R: ['██████ ', '██   ██', '██████ ', '██  ██ ', '██   ██'],
  S: [' ██████', '██     ', ' █████ ', '     ██', '██████ '],
  T: ['███████', '  ██   ', '  ██   ', '  ██   ', '  ██   '],
  U: ['██   ██', '██   ██', '██   ██', '██   ██', ' █████ '],
  V: ['██   ██', '██   ██', '██   ██', ' ██ ██ ', '  ███  '],
  W: ['██   ██', '██   ██', '██ █ ██', '███████', '███ ███'],
  X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'],
  Y: ['██   ██', ' ██ ██ ', '  ███  ', '  ██   ', '  ██   '],
  Z: ['███████', '    ██ ', '   ██  ', '  ██   ', '███████'],
  0: [' █████ ', '██  ███', '██ ████', '███  ██', ' █████ '],
  1: ['  ███  ', ' ████  ', '   ██  ', '   ██  ', '███████'],
  2: [' █████ ', '██   ██', '     ██', '  ███  ', '███████'],
  3: ['██████ ', '     ██', '  ████ ', '     ██', '██████ '],
  4: ['██   ██', '██   ██', '███████', '     ██', '     ██'],
  5: ['███████', '██     ', '██████ ', '     ██', '██████ '],
  6: [' █████ ', '██     ', '██████ ', '██   ██', ' █████ '],
  7: ['███████', '    ██ ', '   ██  ', '  ██   ', '  ██   '],
  8: [' █████ ', '██   ██', ' █████ ', '██   ██', ' █████ '],
  9: [' █████ ', '██   ██', ' ██████', '     ██', ' █████ '],
  ' ': ['       ', '       ', '       ', '       ', '       '],
}

export function generateAsciiLogo(text = 'CLI') {
  const chars = text.toUpperCase().split('')
  const rows = ['', '', '', '', '']
  for (const c of chars) {
    const pattern = FONT[c] || FONT[' ']
    for (let i = 0; i < 5; i++) {
      rows[i] += pattern[i] + '   '
    }
  }
  return rows
}

// ─── Gradient ─────────────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  }
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')
}

export function applyCharGradient(lines, colors) {
  const rgb = colors.map(hexToRgb)
  return lines.map((line) => {
    const chars = line.split('')
    const segment = rgb.length - 1 || 1
    return chars.map((char, i) => {
      const t = i / (chars.length - 1 || 1)
      const scaled = t * segment
      const idx = Math.min(Math.floor(scaled), rgb.length - 2)
      const localT = scaled - idx
      const c1 = rgb[idx]
      const c2 = rgb[idx + 1] || c1
      return {
        text: char,
        color: rgbToHex(
          Math.round(c1.r + (c2.r - c1.r) * localT),
          Math.round(c1.g + (c2.g - c1.g) * localT),
          Math.round(c1.b + (c2.b - c1.b) * localT)
        ),
      }
    })
  })
}

// ─── Engine ───────────────────────────────────────────────────────────────────

/**
 * BridgeCLI – core engine
 *
 * @param {object}   options
 * @param {string}   options.name        - Terminal name shown in header
 * @param {array}    options.commands    - Array of { name, description, action }
 * @param {array}    options.colors      - Gradient color stops for the logo
 * @param {function} options.onChange    - Called whenever state changes (for reactive UIs)
 */
export class BridgeCLI {
  constructor({
    name = 'bridge',
    commands = [],
    colors = ['#8b5cf6', '#3b82f6', '#06b6d4'],
    onChange = null,
  } = {}) {
    this.name = name
    this.colors = colors
    this.onChange = onChange

    // Built-in commands + user commands (user can override built-ins)
    this._builtins = this._makeBuiltins()
    this.commands = [...this._builtins, ...commands]

    // State
    this.output = []    // Array<OutputLine>
    this.headers = []   // Logo + welcome (never scrolls away)
    this.input = ''
    this.history = []
    this.historyIndex = -1
    this.suggestions = []
    this.suggestionIndex = 0
    this.streaming = false

    this._boot()
  }

  // ── OutputLine shape ────────────────────────────────────────────────────────
  // { text: string, color?: string }            plain line
  // { spans: [{text, color}], text: string }    gradient line
  // { html: string }                            raw HTML (vanilla/React only)

  // ── Public state getter ─────────────────────────────────────────────────────

  getState() {
    return {
      name: this.name,
      headers: this.headers,
      output: this.output,
      input: this.input,
      streaming: this.streaming,
      suggestion: this._getSuggestion(),
      prompt: `${this.name.toLowerCase()}@cli:~$`,
    }
  }

  // ── Suggestion ghost ────────────────────────────────────────────────────────

  _getSuggestion() {
    if (!this.input) return ''
    const match = this.commands.find((c) =>
      c.name.toLowerCase().startsWith(this.input.toLowerCase())
    )
    return match ? match.name.slice(this.input.length) : ''
  }

  // ── Boot (logo + welcome) ───────────────────────────────────────────────────

  _boot() {
    this.headers = []
    this.output = []
    this.input = ''

    const logo = generateAsciiLogo(this.name)
    const gradientLogo = applyCharGradient(logo, this.colors)

    gradientLogo.forEach((line) => {
      this.headers.push({ spans: line, text: line.map((c) => c.text).join('') })
    })

    this.headers.push({ text: '' })
    this.headers.push({ text: `> welcome to ${this.name} cli`, color: '#ffffff' })
    this.headers.push({ text: `type 'help' for a list of commands`, color: '#a1a1aa' })
    this.headers.push({ text: '' })

    this._emit()
  }

  // ── Emit change ─────────────────────────────────────────────────────────────



  _emit() {
  this.onChange?.({
    name: this.name,
    headers: this.headers.map(line => ({
      ...line,
      spans: line.spans ? [...line.spans] : undefined,
    })),
    output: this.output.map(line => ({
      ...line,
      spans: line.spans ? [...line.spans] : undefined,
    })),
    input: this.input,
    streaming: this.streaming,
    suggestion: this._getSuggestion(),
    prompt: `${this.name.toLowerCase()}@cli:~$`,
  })
}

  // ── Push output ─────────────────────────────────────────────────────────────

  _push(line) {
    this.output.push(line)
    this._emit()
  }

  // ── Built-in commands ───────────────────────────────────────────────────────

  _makeBuiltins() {
    return [
      {
        name: 'help',
        description: 'list all available commands',
        action: () => {
          const userCmds = this.commands.filter(
            (c) => !['help', 'clear', 'cls', 'reset'].includes(c.name)
          )
          const pad = Math.max(...this.commands.map((c) => c.name.length)) + 4
          const lines = [
            { text: 'available commands:', color: '#8b5cf6' },
            { text: '' },
            ...this.commands.map((c) => ({
              text: `  ${c.name.padEnd(pad)}${c.description || ''}`,
              color: c.name === 'help' || c.name === 'clear' ? '#555' : '#a1a1aa',
            })),
          ]
          lines.forEach((l) => this._push(l))
        },
      },
      {
        name: 'clear',
        description: 'clear terminal output',
        action: () => {
          this.output = []
          this._emit()
        },
      },
      {
        name: 'cls',
        description: 'alias for clear',
        action: () => {
          this.output = []
          this._emit()
        },
      },
      {
        name: 'reset',
        description: 'reboot terminal (redraw logo)',
        action: () => {
          this._boot()
        },
      },
      {
        name: 'echo',
        description: 'echo <text>  – print text back',
        action: (args) => {
          this._push({ text: args.join(' '), color: '#e5e5e5' })
        },
      },
      {
        name: 'history',
        description: 'show command history',
        action: () => {
          if (!this.history.length) {
            this._push({ text: 'no history yet', color: '#555' })
            return
          }
          this.history.forEach((h, i) => {
            this._push({ text: `  ${String(i + 1).padStart(3)}  ${h}`, color: '#a1a1aa' })
          })
        },
      },
    ]
  }

  // ── Run command ─────────────────────────────────────────────────────────────

  async run(raw) {
    const trimmed = raw.trim()
    if (!trimmed) return

    // Echo the command
    this._push({ text: `> ${trimmed}`, color: '#ffffff' })

    // Parse: first token = command name, rest = args
    const [cmdName, ...args] = trimmed.split(/\s+/)

    // Save history
    this.history.push(trimmed)
    this.historyIndex = this.history.length

    // Reset autocomplete
    this.suggestions = []
    this.suggestionIndex = 0

    // Find command (user commands take priority over built-ins)
    const found = [...this.commands].reverse().find(
      (c) => c.name.toLowerCase() === cmdName.toLowerCase()
    )

    if (!found) {
      this._push({ text: `command not found: ${cmdName}  (try 'help')`, color: '#666' })
      return
    }

    // Run it – supports sync and async actions
    try {
      const result = await found.action?.(args, this)

      // If action returned a string or line object, push it
      if (typeof result === 'string') {
        this._push({ text: result, color: '#e5e5e5' })
      } else if (result && typeof result === 'object' && !Array.isArray(result)) {
        this._push(result)
      } else if (Array.isArray(result)) {
        result.forEach((r) => this._push(typeof r === 'string' ? { text: r } : r))
      }
    } catch (err) {
      this._push({ text: `error: ${err.message}`, color: '#ef4444' })
    }

    this._push({ text: '' }) // blank line after output
  }

  // ── Stream output (typewriter) ───────────────────────────────────────────────

  async stream(text, color = '#e5e5e5', speed = 10) {
    this.streaming = true
    const line = { text: '', color }
    this.output.push(line)
    for (const char of text) {
      line.text += char
      this._emit()
      await sleep(speed)
    }
    this.streaming = false
    this._emit()
  }

  // ── Write (programmatic output) ──────────────────────────────────────────────

  write(line) {
    if (typeof line === 'string') {
      this._push({ text: line, color: '#e5e5e5' })
    } else {
      this._push(line)
    }
  }

  writeError(text) {
    this._push({ text, color: '#ef4444' })
  }

  writeSuccess(text) {
    this._push({ text, color: '#22c55e' })
  }

  writeInfo(text) {
    this._push({ text, color: '#3b82f6' })
  }

  // ── Input setters ────────────────────────────────────────────────────────────

  setInput(val) {
    this.input = val
    this._emit()
  }

  // ── History navigation ───────────────────────────────────────────────────────

  navigateHistory(direction) {
    if (!this.history.length) return

    if (direction === 'up') {
      this.historyIndex = Math.max(0, this.historyIndex - 1)
    } else {
      this.historyIndex = Math.min(this.history.length, this.historyIndex + 1)
    }

    this.input = this.history[this.historyIndex] ?? ''
    this._emit()
  }

  // ── Autocomplete ─────────────────────────────────────────────────────────────

  autocomplete() {
    const val = this.input.trim().toLowerCase()
    if (!val) return

    const matches = this.commands.filter((c) =>
      c.name.toLowerCase().startsWith(val)
    )

    if (!matches.length) return

    this.input = matches[this.suggestionIndex % matches.length].name
    this.suggestionIndex = (this.suggestionIndex + 1) % matches.length
    this._emit()
  }
}
