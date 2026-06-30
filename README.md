# @blcklab/bridge

A clean, framework-friendly terminal bridge for web apps.

Bridge is framework-agnostic at the core and ships separate Vue, React, and vanilla entries so framework code is only loaded when you import that framework entry.

## Install

```bash
npm install @blcklab/bridge
```

`@blcklab/freedom` is installed automatically because Bridge uses it for draggable window behavior.

## Imports

```ts
// Core / vanilla
import { createBridge } from '@blcklab/bridge'

// Vue
import Bridge from '@blcklab/bridge/vue'

// React
import { Bridge } from '@blcklab/bridge/react'

// Optional explicit entries
import { createBridge } from '@blcklab/bridge/vanilla'
import { BridgeEngine } from '@blcklab/bridge/core'
```

The root entry does not export Vue or React.

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import Bridge from '@blcklab/bridge/vue'

const open = ref(false)

const commands = [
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

const commands = [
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

## Vanilla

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

Built-in commands include `help`, `clear`, `cls`, `reset`, `echo`, and `history`.

## Props / options

Vue and React components share the same main API. Vanilla uses the same names as options.

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Controlled open state for Vue/React. |
| `commands` | `BridgeCommand[]` | `[]` | Commands available in the terminal. |
| `name` | `string` | `'bridge'` | Terminal name and boot logo. |
| `themePreset` | `BridgeThemePreset` | `'night'` | Theme preset. |
| `theme` | `BridgeTheme` | `{}` | Theme overrides. |
| `width` | `string` | `min(92vw, 56rem)` | Terminal width. |
| `position` | `BridgePosition` | `'center'` | Position preset. |
| `zIndex` | `number \| string` | `50` | Overlay z-index. |
| `overlay` | `boolean` | `false` | Show blur/dark backdrop. |
| `autoClose` | `boolean` | `false` | Close when clicking outside. |
| `autoFocus` | `boolean` | `true` | Focus input when opened. |
| `draggable` | `boolean` | `true` | Enable `@blcklab/freedom` dragging. |
| `caretColor` | `string` | theme caret | Input caret color. |
| `transparency` | `number \| string` | unset | Terminal background transparency only. |
| `minimizable` | `boolean` | `true` | Enable yellow-dot minimize. |
| `fullscreenable` | `boolean` | `true` | Enable green-dot fullscreen. |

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

Example:

```vue
<Bridge v-model:open="open" position="bottom-right" />
```

## Window controls

Red closes and resets state on the next open.

Yellow minimizes and preserves state.

Green toggles fullscreen.

## Themes

Available presets:

```ts
'night'
'light'
'cobalt'
'carbon'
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

Example:

```tsx
<Bridge open={open} onClose={() => setOpen(false)} themePreset="ocean-glass" transparency={0.72} />
```

## Core engine

```ts
import { BridgeEngine } from '@blcklab/bridge/core'

const engine = new BridgeEngine({
  showWelcome: false,
  commands: [{ name: 'hello', action: () => 'world' }],
})

await engine.run('hello')
```

## Public names

```ts
Bridge
BridgeProps
BridgeCommand
BridgeTheme
BridgeInstance
BridgeEngine
createBridge()
```

## Build

```bash
npm install
npm run build
```

The package publishes only `dist`.

```bash
npm publish --access public
```

## Tree-shaking design

- Root entry exports only core and vanilla.
- Vue is only loaded from `@blcklab/bridge/vue`.
- React is only loaded from `@blcklab/bridge/react`.
- Shared logic lives in `src/core`.
- DOM mounting logic lives in `src/vanilla`.
