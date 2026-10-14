# Bridge

A powerful user tool for modern web applications.


<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/bridge?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/bridge?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/bridge/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/bridge?style=flat-square" alt="license" />
</p>

## Features

- Vue, React, and vanilla JavaScript support
- Built-in command engine
- Draggable terminal window
- Minimize and fullscreen controls
- Responsive SumiJS-powered ASCII boot logo
- Glass theme presets
- No CSS import required

## Install

```bash
npm install @blcklab/bridge
```

Bridge delegates boot-logo ASCII rendering to [`@blcklab/sumijs`](https://github.com/blcklab/sumijs). The core imports only the tree-shakeable text renderer and block font entry points; Bridge keeps responsibility for terminal-specific color spans and presentation.

## Imports

```ts
// Vanilla
import { createBridge } from '@blcklab/bridge'

// Vue
import Bridge from '@blcklab/bridge/vue'

// React
import { Bridge } from '@blcklab/bridge/react'
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import Bridge from '@blcklab/bridge/vue'
import type { BridgeCommand } from '@blcklab/bridge'

const open = ref(false)

const commands: BridgeCommand[] = [
  {
    name: 'greet',
    description: 'Say hello',
    action: () => 'Hello from Bridge!',
  },
]
</script>

<template>
  <button @click="open = true">Open Bridge</button>

  <Bridge
    v-model:open="open"
    :commands="commands"
    theme-preset="aurora"
    width="720px"
  />
</template>
```

## React

```tsx
import { useState } from 'react'
import { Bridge } from '@blcklab/bridge/react'
import type { BridgeCommand } from '@blcklab/bridge'

const commands: BridgeCommand[] = [
  {
    name: 'greet',
    description: 'Say hello',
    action: () => 'Hello from Bridge!',
  },
]

export function App() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Bridge</button>

      <Bridge
        open={open}
        onClose={() => setOpen(false)}
        commands={commands}
        themePreset="aurora"
        width="720px"
      />
    </>
  )
}
```

## Vanilla JavaScript

```ts
import { createBridge } from '@blcklab/bridge'

const bridge = createBridge({
  hotkey: '`',
  commands: [
    {
      name: 'greet',
      description: 'Say hello',
      action: () => 'Hello from Bridge!',
    },
  ],
})

bridge.open()
```

## Commands

```ts
import type { BridgeCommand } from '@blcklab/bridge'

const commands: BridgeCommand[] = [
  {
    name: 'deploy',
    description: 'Deploy the app',
    aliases: ['ship'],
    action: async (args, bridge) => {
      bridge.writeInfo('Deploying...')
      return 'Done.'
    },
  },
]
```

Built-in commands:

```txt
help
clear
cls
reset
echo
history
```

## Props and options

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Controlled open state for Vue and React. |
| `commands` | `BridgeCommand[]` | `[]` | Commands available in the terminal. |
| `name` | `string` | `'bridge'` | Terminal name and boot logo. |
| `themePreset` | `BridgeThemePreset` | `'night'` | Theme preset. |
| `theme` | `BridgeTheme` | `{}` | Theme overrides. |
| `width` | `string` | `min(92vw, 56rem)` | Terminal width. |
| `position` | `BridgePosition` | `'center'` | Initial position preset. |
| `zIndex` | `number \| string` | `50` | Window z-index. |
| `overlay` | `boolean` | `false` | Show a dark blurred backdrop. |
| `autoClose` | `boolean` | `false` | Close when clicking outside the terminal. |
| `autoFocus` | `boolean` | `true` | Focus input when opened. |
| `draggable` | `boolean` | `true` | Enable dragging. |
| `caretColor` | `string` | theme caret | Input caret color. |
| `transparency` | `number \| string` | unset | Terminal background transparency. |
| `minimizable` | `boolean` | `true` | Enable minimize control. |
| `fullscreenable` | `boolean` | `true` | Enable fullscreen control. |

## Position presets

```ts
'center'
'middle'
'top'
'bottom'
'left'
'right'
'top-left'
'top-right'
'bottom-left'
'bottom-right'
```

```vue
<Bridge v-model:open="open" position="bottom-right" />
```

## Window controls

| Control | Behavior |
| --- | --- |
| Red | Close terminal. |
| Yellow | Minimize terminal. |
| Green | Toggle fullscreen. |

## Themes

Available presets:

```ts
'night'
'light'
'cobalt'
'carbon'
'premiumGlass'
'glass'
'frost'
'aurora'
'obsidian'
'rose-glass'
'emerald-glass'
'sunset-glass'
'ocean-glass'
'violet-glass'
```

```tsx
<Bridge
  open={open}
  onClose={() => setOpen(false)}
  themePreset="ocean-glass"
  transparency={0.72}
/>
```

Theme overrides can also target the built-in `help` command list without affecting other terminal output:

```ts
const theme = {
  commandBg: 'rgba(3, 7, 18, 0.24)',
  commandBorder: 'rgba(255, 255, 255, 0.08)',
  commandText: 'rgba(226, 232, 240, 0.88)',
  commandRadius: '0.55rem',
}
```

Use it with `theme={theme}` in React, `:theme="theme"` in Vue, or the `theme` option in vanilla Bridge.

## Core engine

```ts
import { BridgeEngine } from '@blcklab/bridge/core'

const engine = new BridgeEngine({
  showWelcome: false,
  commands: [{ name: 'hello', action: () => 'world' }],
})

await engine.run('hello')
```

## License

MIT
