export type BridgeSpan = {
  text: string
  color?: string
}

export type BridgeOutputLine = {
  text?: string
  color?: string
  spans?: BridgeSpan[]
  kind?: 'normal' | 'info' | 'success' | 'error' | 'logo' | 'command'
  [key: string]: unknown
}

export type BridgeCommandResult =
  | string
  | BridgeOutputLine
  | Array<string | BridgeOutputLine>
  | void
  | Promise<string | BridgeOutputLine | Array<string | BridgeOutputLine> | void>

export type BridgeCommand = {
  name: string
  description?: string
  aliases?: string[]
  category?: string
  hidden?: boolean
  action?: (args: string[], cli: BridgeEngine) => BridgeCommandResult
}

export type BridgeEvent = 'boot' | 'change' | 'command:start' | 'command:end' | 'command:error' | 'write'

export type BridgePlugin = {
  name?: string
  setup: (cli: BridgeEngine) => void | (() => void)
}

export type BridgeState = {
  name: string
  headers: BridgeOutputLine[]
  output: BridgeOutputLine[]
  input: string
  streaming: boolean
  suggestion: string
  prompt: string
}

export type BridgeEngineOptions = {
  name?: string
  commands?: BridgeCommand[]
  colors?: string[]
  prompt?: string | ((cli: BridgeEngine) => string)
  welcome?: string | BridgeOutputLine | Array<string | BridgeOutputLine>
  showWelcome?: boolean
  maxHistory?: number
  maxOutput?: number
  onChange?: (state: BridgeState) => void
  plugins?: BridgePlugin[]
}

const DEFAULT_COLORS = ['#8b5cf6', '#3b82f6', '#06b6d4']
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const FONT: Record<string, string[]> = {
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
  '-': ['       ', '       ', '███████', '       ', '       '],
  '_': ['       ', '       ', '       ', '       ', '███████'],
  ' ': ['       ', '       ', '       ', '       ', '       '],
}

export function generateAsciiLogo(text = 'CLI') {
  const rows = ['', '', '', '', '']
  for (const char of text.toUpperCase().split('')) {
    const pattern = FONT[char] ?? FONT[' ']
    for (let index = 0; index < rows.length; index += 1) {
      rows[index] += `${pattern[index]}   `
    }
  }
  return rows.map((row) => row.trimEnd())
}

function normalizeHex(hex: string) {
  const clean = hex.replace('#', '').trim()
  if (clean.length === 3) return clean.split('').map((x) => x + x).join('')
  return clean.padEnd(6, '0').slice(0, 6)
}

function hexToRgb(hex: string) {
  const h = normalizeHex(hex)
  return {
    r: Number.parseInt(h.slice(0, 2), 16),
    g: Number.parseInt(h.slice(2, 4), 16),
    b: Number.parseInt(h.slice(4, 6), 16),
  }
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((value) => Math.max(0, Math.min(255, value)).toString(16).padStart(2, '0')).join('')}`
}

export function applyCharGradient(lines: string[], colors: string[] = DEFAULT_COLORS): BridgeSpan[][] {
  const safeColors = colors.length ? colors : DEFAULT_COLORS
  const rgb = safeColors.map(hexToRgb)

  return lines.map((line) => {
    const chars = line.split('')
    const segments = Math.max(1, rgb.length - 1)

    return chars.map((char, index) => {
      const t = chars.length <= 1 ? 0 : index / (chars.length - 1)
      const scaled = t * segments
      const colorIndex = Math.min(Math.floor(scaled), rgb.length - 2)
      const localT = scaled - colorIndex
      const from = rgb[colorIndex] ?? rgb[0]
      const to = rgb[colorIndex + 1] ?? from

      return {
        text: char,
        color: rgbToHex(
          Math.round(from.r + (to.r - from.r) * localT),
          Math.round(from.g + (to.g - from.g) * localT),
          Math.round(from.b + (to.b - from.b) * localT),
        ),
      }
    })
  })
}

function toLine(line: string | BridgeOutputLine): BridgeOutputLine {
  return typeof line === 'string' ? { text: line } : { ...line }
}

function cloneLine(line: BridgeOutputLine): BridgeOutputLine {
  return {
    ...line,
    spans: line.spans?.map((span) => ({ ...span })),
  }
}

function normalizeResult(result: Awaited<BridgeCommandResult>): BridgeOutputLine[] {
  if (result == null) return []
  const list = Array.isArray(result) ? result : [result]
  return list.map(toLine)
}

function parseCommand(raw: string) {
  const parts = raw.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []
  const [name = '', ...args] = parts.map((part) => part.replace(/^['"]|['"]$/g, ''))
  return { name, args }
}

export class BridgeEngine {
  name: string
  colors: string[]
  input = ''
  output: BridgeOutputLine[] = []
  headers: BridgeOutputLine[] = []
  history: string[] = []
  historyIndex = -1
  streaming = false
  commands: BridgeCommand[] = []

  private builtins: BridgeCommand[]
  private promptTemplate: BridgeEngineOptions['prompt']
  private welcome: BridgeEngineOptions['welcome']
  private showWelcome: boolean
  private maxHistory: number
  private maxOutput: number
  private listeners = new Set<(state: BridgeState) => void>()
  private eventListeners = new Map<BridgeEvent, Set<(payload: unknown) => void>>()
  private cleanups: Array<() => void> = []

  constructor(options: BridgeEngineOptions = {}) {
    this.name = options.name ?? 'bridge'
    this.colors = options.colors ?? DEFAULT_COLORS
    this.promptTemplate = options.prompt
    this.welcome = options.welcome
    this.showWelcome = options.showWelcome ?? true
    this.maxHistory = options.maxHistory ?? 100
    this.maxOutput = options.maxOutput ?? 1000
    this.builtins = this.makeBuiltins()
    this.setCommands(options.commands ?? [])
    if (options.onChange) this.subscribe(options.onChange)
    for (const plugin of options.plugins ?? []) {
      const cleanup = plugin.setup(this)
      if (typeof cleanup === 'function') this.cleanups.push(cleanup)
    }
    this.boot()
  }

  getState(): BridgeState {
    return {
      name: this.name,
      headers: this.headers.map(cloneLine),
      output: this.output.map(cloneLine),
      input: this.input,
      streaming: this.streaming,
      suggestion: this.getSuggestion(),
      prompt: this.getPrompt(),
    }
  }

  subscribe(listener: (state: BridgeState) => void) {
    this.listeners.add(listener)
    listener(this.getState())
    return () => this.listeners.delete(listener)
  }

  setOptions(options: BridgeEngineOptions = {}) {
    if (options.name !== undefined) this.name = options.name
    if (options.colors !== undefined) this.colors = options.colors
    if (options.prompt !== undefined) this.promptTemplate = options.prompt
    if (options.welcome !== undefined) this.welcome = options.welcome
    if (options.showWelcome !== undefined) this.showWelcome = options.showWelcome
    if (options.maxHistory !== undefined) this.maxHistory = options.maxHistory
    if (options.maxOutput !== undefined) this.maxOutput = options.maxOutput
    if (options.commands !== undefined) this.setCommands(options.commands)
    this.emit()
  }

  on(event: BridgeEvent, listener: (payload: unknown) => void) {
    const bucket = this.eventListeners.get(event) ?? new Set<(payload: unknown) => void>()
    bucket.add(listener)
    this.eventListeners.set(event, bucket)
    return () => bucket.delete(listener)
  }

  addCommand(command: BridgeCommand) {
    this.setCommands([...this.commands.filter((item) => item.name !== command.name), command])
  }

  removeCommand(name: string) {
    this.commands = this.commands.filter((item) => item.name !== name)
    this.emit()
  }

  destroy() {
    for (const cleanup of this.cleanups.splice(0)) cleanup()
    this.listeners.clear()
    this.eventListeners.clear()
  }

  setCommands(commands: BridgeCommand[] = []) {
    const map = new Map<string, BridgeCommand>()
    for (const command of [...this.builtins, ...commands]) map.set(command.name, command)
    this.commands = [...map.values()]
    this.emit()
  }

  boot() {
    this.headers = applyCharGradient(generateAsciiLogo(this.name), this.colors).map((spans) => ({ spans, kind: 'logo' }))
    this.output = []
    this.input = ''
    if (this.showWelcome) {
      const welcome = this.welcome ?? `Type "help" to list commands.`
      this.output.push(...normalizeResult(welcome))
    }
    this.emit()
    this.emitEvent('boot', this.getState())
  }

  async run(raw: string) {
    const commandLine = raw.trim()
    if (!commandLine) return

    this.write({ text: `${this.getPrompt()} ${commandLine}`, color: 'var(--bridge-muted)' })
    this.history = [commandLine, ...this.history.filter((item) => item !== commandLine)].slice(0, this.maxHistory)
    this.historyIndex = -1

    const { name, args } = parseCommand(commandLine)
    const command = this.findCommand(name)

    if (!command) {
      this.writeError(`Command not found: ${name}`)
      return
    }

    this.emitEvent('command:start', { raw: commandLine, name, args, command })

    try {
      const result = await command.action?.(args, this)
      for (const line of normalizeResult(result)) this.write(line)
      this.emitEvent('command:end', { raw: commandLine, name, args, command })
    } catch (error) {
      this.emitEvent('command:error', { raw: commandLine, name, args, command, error })
      this.writeError(error instanceof Error ? error.message : String(error))
    }
  }

  async stream(text: string, color?: string, speed = 16) {
    this.streaming = true
    const line: BridgeOutputLine = { text: '', color }
    this.output.push(line)
    this.emit()
    for (const char of text) {
      line.text = `${line.text ?? ''}${char}`
      this.trimOutput()
      this.emit()
      await sleep(speed)
    }
    this.streaming = false
    this.emit()
  }

  write(line: string | BridgeOutputLine) {
    const outputLine = toLine(line)
    this.output.push(outputLine)
    this.emitEvent('write', outputLine)
    this.trimOutput()
    this.emit()
  }

  writeError(text: string) {
    this.write({ text, color: '#ef4444', kind: 'error' })
  }

  writeSuccess(text: string) {
    this.write({ text, color: '#22c55e', kind: 'success' })
  }

  writeInfo(text: string) {
    this.write({ text, color: '#38bdf8', kind: 'info' })
  }

  setInput(value: string) {
    this.input = value
    this.emit()
  }

  navigateHistory(direction: 'up' | 'down') {
    if (!this.history.length) return
    if (direction === 'up') this.historyIndex = Math.min(this.historyIndex + 1, this.history.length - 1)
    else this.historyIndex = Math.max(this.historyIndex - 1, -1)
    this.setInput(this.historyIndex === -1 ? '' : this.history[this.historyIndex] ?? '')
  }

  autocomplete() {
    const suggestion = this.getSuggestion()
    if (suggestion) this.setInput(this.input + suggestion)
  }

  private getPrompt() {
    if (typeof this.promptTemplate === 'function') return this.promptTemplate(this)
    return this.promptTemplate ?? `${this.name.toLowerCase()}@cli:~$`
  }

  private getSuggestion() {
    if (!this.input) return ''
    const command = this.commands.find((item) => item.name.toLowerCase().startsWith(this.input.toLowerCase()))
    return command ? command.name.slice(this.input.length) : ''
  }

  private findCommand(name: string) {
    const target = name.toLowerCase()
    return this.commands.find((command) => command.name.toLowerCase() === target || command.aliases?.some((alias) => alias.toLowerCase() === target))
  }

  private makeBuiltins(): BridgeCommand[] {
    return [
      {
        name: 'help',
        description: 'List available commands',
        action: () => {
          const visible = this.commands.filter((command) => !command.hidden)
          return visible.map((command) => ({
            text: `${command.name.padEnd(14)} ${command.description ?? ''}`,
            kind: 'command' as const
          }))
        },
      },
      {
        name: 'clear',
        aliases: ['cls'],
        description: 'Clear output',
        action: () => {
          this.output = []
          this.emit()
        },
      },
      {
        name: 'reset',
        description: 'Reset terminal',
        action: () => this.boot(),
      },
      {
        name: 'echo',
        description: 'Print text',
        action: (args) => args.join(' '),
      },
      {
        name: 'history',
        description: 'Show command history',
        action: () => this.history.map((item, index) => `${index + 1}. ${item}`),
      },
    ]
  }

  private trimOutput() {
    if (this.output.length > this.maxOutput) this.output = this.output.slice(-this.maxOutput)
  }

  private emit() {
    const state = this.getState()
    for (const listener of this.listeners) listener(state)
    this.emitEvent('change', state)
  }

  private emitEvent(event: BridgeEvent, payload: unknown) {
    for (const listener of this.eventListeners.get(event) ?? []) listener(payload)
  }
}
