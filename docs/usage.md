# Using Bridge

Install Bridge with `npm install @blcklab/bridge`. The [README](../README.md#run-your-first-command) has a plain JavaScript example. In a browser app, use `bridge.open()` to show the terminal and `bridge.destroy()` when you remove it.

## React

In React 18 or later, use `open` to show the terminal and `onClose` to update your state when the user closes it.

```jsx
import { useState } from 'react'
import { Bridge } from '@blcklab/bridge/react'

const commands = [
  { name: 'greet', description: 'Say hello', action: () => 'Hello from Bridge!' },
]

export default function App() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Open terminal</button>
      <Bridge open={open} onClose={() => setOpen(false)} commands={commands} />
    </>
  )
}
```

## Vue

In Vue 3, use `v-model:open` to keep the terminal and your app in sync.

```vue
<script setup>
import { ref } from 'vue'
import Bridge from '@blcklab/bridge/vue'

const open = ref(false)
const commands = [
  { name: 'greet', description: 'Say hello', action: () => 'Hello from Bridge!' },
]
</script>

<template>
  <button @click="open = true">Open terminal</button>
  <Bridge v-model:open="open" :commands="commands" />
</template>
```

## Commands

A command has a `name` and an `action`. Add a `description` to explain it in `help` and `aliases` to give users shortcuts. The action receives the arguments and the Bridge engine. Return text to print it, or use the engine to write output as you go. Actions can be async.

```js
const commands = [
  {
    name: 'greet',
    description: 'Greet someone by name',
    aliases: ['hi'],
    action: (args) => `Hello, ${args.join(' ') || 'there'}!`,
  },
]
```

Pass the array as the `commands` option or prop, then try `hi Maya`. Bridge includes `help`, `clear` (also `cls`), `reset`, `echo`, and `history`.

## Themes and window options

You can pass these options to `createBridge()` or use them as component props. In Vue templates, use kebab-case for multiword props, such as `theme-preset="aurora"`.

| Option | Default | What it does |
| --- | --- | --- |
| `name` | `'bridge'` | Sets the terminal title and boot logo. |
| `themePreset` | `'night'` | Picks a built-in theme. |
| `theme` | `{}` | Overrides individual theme values. |
| `width` | `min(92vw, 56rem)` | Sets the terminal width. |
| `position` | `'center'` | Places the window when it opens. |
| `zIndex` | `50` | Sets the window's stacking order. |
| `overlay` | `false` | Adds a dimmed backdrop. |
| `autoClose` | `false` | Closes the terminal when users click outside it. |
| `autoFocus` | `true` | Focuses the input when the terminal opens. |
| `draggable` | `true` | Lets users drag the terminal. |
| `caretColor` | From the theme | Changes the input caret color. |
| `transparency` | From the theme | Sets how visible the background is, from `0` to `1` or as a CSS percentage. |
| `minimizable` | `true` | Enables the yellow minimize control. |
| `fullscreenable` | `true` | Enables the green fullscreen control. |

For vanilla JavaScript, set `hotkey` to a key such as the backtick to toggle Bridge. The red window control closes the terminal.

Set `position` to `center`, `middle`, `top`, `bottom`, `left`, `right`, `top-left`, `top-right`, `bottom-left`, or `bottom-right`.

Set `themePreset` to `night`, `light`, `cobalt`, `carbon`, `premiumGlass`, `glass`, `frost`, `aurora`, `obsidian`, `rose-glass`, `emerald-glass`, `sunset-glass`, `ocean-glass`, or `violet-glass`.

To style the command list in `help`, set `commandBg`, `commandBorder`, `commandText`, or `commandRadius` in `theme`.

## Command engine

Use `BridgeEngine` if you want to run commands in your own interface.

```js
import { BridgeEngine } from '@blcklab/bridge/core'

const engine = new BridgeEngine({
  showWelcome: false,
  commands: [{ name: 'greet', action: () => 'Hello from Bridge!' }],
})

await engine.run('greet')
console.log(engine.getState().output)
```
