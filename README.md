# @blcklab/bridge

Framework-agnostic web terminal for **Vue**, **React**, and **vanilla JavaScript**.

Bridge ships as a build-step npm library using `tsup`. Users do not need to import CSS manually because styles are injected automatically.

## Install

```bash
npm install @blcklab/bridge
```

`@blcklab/freedom` is a normal dependency, so it installs automatically with Bridge.

## Imports

```ts
import { vueBridge } from '@blcklab/bridge'
import { reactBridge } from '@blcklab/bridge'
import { createBridge } from '@blcklab/bridge'
```

Optional subpath imports are also available:

```ts
import BridgeCLI from '@blcklab/bridge/vue'
import { BridgeCLI } from '@blcklab/bridge/react'
import { createBridge } from '@blcklab/bridge/vanilla'
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vueBridge as BridgeCLI } from '@blcklab/bridge'

const open = ref(false)

const commands = [
  {
    name: 'hello',
    description: 'Say hello',
    action: () => 'Hello from Bridge!',
  },
]
</script>

<template>
  <button @click="open = true">Open terminal</button>

  <BridgeCLI
    v-model:open="open"
    name="myapp"
    :commands="commands"
    position="center"
    width="720px"
  />
</template>
```

## React

```tsx
import { useState } from 'react'
import { reactBridge as BridgeCLI } from '@blcklab/bridge'

const commands = [
  {
    name: 'hello',
    description: 'Say hello',
    action: () => 'Hello from Bridge!',
  },
]

export default function App() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Open terminal</button>

      <BridgeCLI
        open={open}
        onClose={() => setOpen(false)}
        name="myapp"
        commands={commands}
        position="center"
        width="720px"
      />
    </>
  )
}
```

## Vanilla JavaScript

```ts
import { createBridge } from '@blcklab/bridge'

const cli = createBridge({
  name: 'myapp',
  commands: [
    {
      name: 'hello',
      description: 'Say hello',
      action: () => 'Hello from Bridge!',
    },
  ],
})

cli.open()
```

## Commands

```ts
type BridgeCommand = {
  name: string
  description?: string
  aliases?: string[]
  action?: (args: string[], cli: BridgeCLI) => string | void | Promise<string | void>
}
```

Example:

```ts
const commands = [
  {
    name: 'theme',
    description: 'Toggle theme',
    aliases: ['dark'],
    action: () => 'Theme toggled',
  },
]
```

## Props and options

| Prop / option | Default | Description |
| --- | --- | --- |
| `open` | `false` | Vue/React controlled open state. |
| `name` | `'bridge'` | Terminal/app name. |
| `commands` | `[]` | Command list. |
| `colors` | purple/blue/cyan | ASCII logo gradient colors. |
| `themePreset` | `'night'` | Theme preset. |
| `theme` | `{}` | Theme override object. |
| `width` | `min(92vw, 56rem)` | Terminal width. |
| `position` | `'center'` | Position preset. |
| `zIndex` | `50` | Overlay z-index. |
| `caretColor` | theme caret | Input caret color. |
| `transparency` | unchanged | Terminal background transparency only. |
| `overlay` | `false` | Adds dark/blur backdrop when true. |
| `autoClose` | `false` | Outside click closes when true. |
| `autoFocus` | `true` | Focus input when opened. |
| `draggable` | `true` | Uses `@blcklab/freedom` drag behavior. |
| `minimizable` | `true` | Enables yellow-dot minimize. |
| `fullscreenable` | `true` | Enables green-dot fullscreen. |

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

Default is `center` because it is the safest visible position for a terminal/command-palette UI.

```vue
<BridgeCLI v-model:open="open" position="bottom-right" />
```

## Overlay and outside click

No overlay by default:

```vue
<BridgeCLI v-model:open="open" />
```

Enable blur/dark backdrop and outside-click close:

```vue
<BridgeCLI v-model:open="open" overlay auto-close />
```

## Transparency

`transparency` only affects the terminal background, not text or input readability.

```vue
<BridgeCLI v-model:open="open" :transparency="0.72" />
```

```ts
createBridge({ transparency: 0.72 })
```

## Caret color

```vue
<BridgeCLI v-model:open="open" caret-color="#22d3ee" />
```

```tsx
<BridgeCLI open={open} onClose={() => setOpen(false)} caretColor="#22d3ee" />
```

## Window controls

Bridge includes Apple-style titlebar dots:

- **Red** closes the terminal. On the next open, the terminal boots fresh.
- **Yellow** minimizes the terminal. It hides the terminal without resetting current CLI state.
- **Green** toggles fullscreen.

Vue events:

```vue
<BridgeCLI
  v-model:open="open"
  @minimize="console.log('minimized')"
  @fullscreen-change="value => console.log(value)"
/>
```

React callbacks:

```tsx
<BridgeCLI
  open={open}
  onClose={() => setOpen(false)}
  onMinimize={() => console.log('minimized')}
  onFullscreenChange={(value) => console.log(value)}
/>
```

Vanilla methods:

```ts
const cli = createBridge()

cli.minimize()
cli.toggleFullscreen()
```

## Engine API

```ts
cli.engine.write('Hello')
cli.engine.writeSuccess('Done')
cli.engine.writeError('Failed')
cli.engine.writeInfo('Loading...')
await cli.engine.run('help')
```


## Glass themes

Bridge includes the original presets plus extra glass presets. No CSS import is needed; styles are injected automatically.

```vue
<BridgeCLI v-model:open="open" theme-preset="aurora" />
<BridgeCLI v-model:open="open" theme-preset="frost" :transparency="0.72" />
```

```tsx
<BridgeCLI open={open} onClose={() => setOpen(false)} themePreset="ocean-glass" />
```

```ts
createBridge({
  themePreset: 'violet-glass',
  transparency: 0.72,
})
```

Available presets:

- `night`
- `light`
- `cobalt`
- `carbon`
- `glass`
- `frost`
- `aurora`
- `obsidian`
- `rose-glass`
- `emerald-glass`
- `sunset-glass`
- `ocean-glass`
- `violet-glass`

For custom glass styling, pass a `theme` object:

```ts
const theme = {
  bg: 'rgba(15, 23, 42, 0.58)',
  border: 'rgba(255, 255, 255, 0.22)',
  terminalBlur: '34px',
  terminalSaturation: '180%',
  glow: 'radial-gradient(circle at 20% 0%, rgba(125,211,252,.18), transparent 36%)',
}
```

## Build and publish

```bash
npm install
npm run build
npm publish --access public
```

The package publishes only built output:

```json
{
  "files": ["dist", "README.md", "LICENSE"]
}
```

## Recommended package structure

```txt
src/
  core/
  vue/
  react/
  vanilla/
  index.ts
  style.ts
package.json
tsconfig.json
tsup.config.ts
README.md
LICENSE
```

`dist/` is generated by `npm run build` and should not be edited manually.


## Window controls note

The green dot toggles fullscreen immediately. Fullscreen CSS uses fixed inset sizing so it works even when `@blcklab/freedom` has applied inline drag positioning. The yellow dot minimizes without resetting CLI state.
