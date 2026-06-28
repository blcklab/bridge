# bridge-cli

A sleek web CLI terminal overlay. Drop it into **Vue 3**, **React**, or plain **vanilla JS** — zero dependencies beyond your chosen framework.

```
npm install bridge-cli
```

---

## Features

- ASCII logo with per-character gradient on boot
- Command history (↑ ↓)
- Ghost inline autocomplete (Tab)
- Async command support (fetch, animations, streams)
- Programmatic `write` / `writeError` / `writeSuccess` / `writeInfo`
- Built-in commands: `help`, `clear`, `cls`, `reset`, `echo`, `history`
- Theming via CSS variables
- Hotkey support (vanilla)
- `engineRef` escape hatch for imperative control

---

## Vue 3

```vue
<script setup>
import { ref } from 'vue'
import BridgeCLI from 'bridge-cli/vue'

const open = ref(false)

const commands = [
  {
    name: 'greet',
    description: 'say hello',
    action: () => 'Hello, world!',
  },
  {
    name: 'fetch-joke',
    description: 'fetch a random joke from the internet',
    action: async (args, cli) => {
      cli.writeInfo('fetching joke...')
      const res = await fetch('https://icanhazdadjoke.com/', {
        headers: { Accept: 'application/json' },
      })
      const { joke } = await res.json()
      return joke
    },
  },
]
</script>

<template>
  <button @click="open = true">Open terminal</button>

  <BridgeCLI
    v-model:open="open"
    name="myapp"
    :commands="commands"
    :colors="['#8b5cf6', '#3b82f6', '#06b6d4']"
  />
</template>
```

### Props

| Prop       | Type      | Default                          | Description                        |
|------------|-----------|----------------------------------|------------------------------------|
| `open`     | `Boolean` | `false`                          | v-model:open toggle                |
| `name`     | `String`  | `'bridge'`                       | App name shown in logo + titlebar  |
| `commands` | `Array`   | `[]`                             | Array of command objects           |
| `colors`   | `Array`   | `['#8b5cf6','#3b82f6','#06b6d4']`| Logo gradient color stops          |
| `theme`    | `Object`  | `{}`                             | Override CSS variables             |

---

## React

```jsx
import { useState, useRef } from 'react'
import { BridgeCLI } from 'bridge-cli/react'

const commands = [
  {
    name: 'greet',
    description: 'say hello',
    action: () => 'Hello, world!',
  },
]

export default function App() {
  const [open, setOpen] = useState(false)
  const cliRef = useRef(null)   // optional: access engine imperatively

  return (
    <>
      <button onClick={() => setOpen(true)}>Open terminal</button>

      <BridgeCLI
        open={open}
        onClose={() => setOpen(false)}
        name="myapp"
        commands={commands}
        engineRef={cliRef}
      />
    </>
  )
}
```

### Props

| Prop        | Type       | Default    | Description                          |
|-------------|------------|------------|--------------------------------------|
| `open`      | `boolean`  | `false`    | Controlled open state                |
| `onClose`   | `function` | —          | Called when Esc or × is pressed      |
| `name`      | `string`   | `'bridge'` | App name                             |
| `commands`  | `array`    | `[]`       | Command objects                      |
| `colors`    | `array`    | purple→blue→cyan | Logo gradient                  |
| `theme`     | `object`   | `{}`       | CSS variable overrides               |
| `engineRef` | `ref`      | —          | Set to get engine access             |

---

## Vanilla JS

```js
import { createBridge } from 'bridge-cli/vanilla'

const cli = createBridge({
  name: 'myapp',
  commands: [
    { name: 'greet', description: 'say hello', action: () => 'Hello!' },
  ],
  hotkey: '`',   // press backtick to toggle
})

// Programmatic control
cli.open()
cli.close()
cli.toggle()

// Write output at any time
cli.engine.write('task complete')
cli.engine.writeSuccess('deployed ✓')
cli.engine.writeError('connection refused')

// Tear down
cli.destroy()
```

### Options

| Option    | Type       | Default               | Description                        |
|-----------|------------|-----------------------|------------------------------------|
| `name`    | `string`   | `'bridge'`            | App name                           |
| `commands`| `array`    | `[]`                  | Command objects                    |
| `colors`  | `array`    | purple→blue→cyan      | Logo gradient                      |
| `theme`   | `object`   | `{}`                  | CSS variable overrides             |
| `mountTo` | `Element`  | `document.body`       | Where to attach the terminal DOM   |
| `hotkey`  | `string`   | `null`                | Key to toggle terminal (e.g. `'``'`) |

---

## Commands

Each command is a plain object:

```js
{
  name: 'deploy',
  description: 'deploy to production',

  // action receives: (args: string[], cli: BridgeCLI) => string | object | array | void
  action: async (args, cli) => {
    cli.writeInfo('deploying...')

    // args = tokens after the command name
    const env = args[0] ?? 'staging'

    await deploy(env)

    cli.writeSuccess(`deployed to ${env}`)

    // Returning a string pushes it as output too
    // Return nothing if you already pushed via cli.write*
  },
}
```

### Return values

| Return type         | Effect                                      |
|---------------------|---------------------------------------------|
| `string`            | Pushed as a plain output line               |
| `{ text, color }`   | Pushed as a colored line                    |
| `Array`             | Each item pushed individually               |
| `void` / `undefined`| Nothing pushed (use `cli.write*` instead)   |

---

## Theming

Pass a `theme` object to override CSS variables:

```js
{
  bg:     'rgba(10,10,20,0.9)',       // terminal background
  border: 'rgba(139,92,246,0.3)',     // border color
  prompt: '#f472b6',                  // prompt color
  font:   '"Operator Mono", monospace',
}
```

---

## Programmatic API (`engine`)

Every adapter exposes the underlying `BridgeCLI` engine instance:

```js
// Vue: via defineExpose, access via template ref
// React: via engineRef prop
// Vanilla: cli.engine

engine.write('hello')                          // plain line
engine.writeSuccess('done ✓')                  // green
engine.writeError('something failed')          // red
engine.writeInfo('loading...')                 // blue
engine.stream('typing...', '#e5e5e5', 15)      // typewriter effect (async)
engine.run('greet')                            // run a command programmatically
```

---

## Built-in commands

| Command   | Description                     |
|-----------|---------------------------------|
| `help`    | List all commands               |
| `clear`   | Clear output                    |
| `cls`     | Alias for clear                 |
| `reset`   | Reboot terminal (redraw logo)   |
| `echo`    | Echo arguments back             |
| `history` | Show command history            |

---

## License

MIT
