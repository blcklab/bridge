# @blcklab/bridge

A tiny framework-agnostic web terminal for **Vue**, **React**, and **vanilla JavaScript**.

Bridge is built like a real npm library: source lives in `src`, `npm run build` generates `dist`, and npm publishes only the built output.

Styles are injected automatically. Users do **not** need to import a CSS file.

## Install

```bash
npm install @blcklab/bridge
```

Bridge uses `@blcklab/freedom` internally for dragging. Because it is listed as a dependency, users do not need to install it separately. Publish `@blcklab/freedom` first, then publish `@blcklab/bridge`.

Install the framework you use:

```bash
npm install vue
# or
npm install react react-dom
```

## Import

Root exports:

```ts
import { vueBridge } from '@blcklab/bridge'
import { reactBridge } from '@blcklab/bridge'
import { createBridge } from '@blcklab/bridge'
```

Subpath imports are also available:

```ts
import BridgeCLI from '@blcklab/bridge/vue'
import { BridgeCLI } from '@blcklab/bridge/react'
import { createBridge } from '@blcklab/bridge/vanilla'
```

## No CSS import required

Do **not** add this:

```ts
import '@blcklab/bridge/style.css'
```

Bridge injects the styles automatically when the Vue, React, or vanilla adapter is used.

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vueBridge as BridgeCLI } from '@blcklab/bridge'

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
  <button @click="open = true">Open terminal</button>

  <BridgeCLI
    v-model:open="open"
    name="myapp"
    :commands="commands"
    position="bottom-right"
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
    name: 'greet',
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
        position="top-right"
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
  hotkey: '`',
  position: 'bottom-right',
  width: '720px',
  commands: [
    { name: 'greet', description: 'Say hello', action: () => 'Hello!' },
  ],
})

cli.open()
```

## Positioning

Bridge defaults to `position="center"`. This is the best default for a terminal overlay because it is visible immediately on desktop and mobile.

```vue
<BridgeCLI v-model:open="open" />
```

To use a different built-in fixed position, pass a preset:

```vue
<BridgeCLI v-model:open="open" position="center" />
<BridgeCLI v-model:open="open" position="top" />
<BridgeCLI v-model:open="open" position="bottom" />
<BridgeCLI v-model:open="open" position="left" />
<BridgeCLI v-model:open="open" position="right" />
<BridgeCLI v-model:open="open" position="top-left" />
<BridgeCLI v-model:open="open" position="top-right" />
<BridgeCLI v-model:open="open" position="bottom-left" />
<BridgeCLI v-model:open="open" position="bottom-right" />
```

Available presets:

```ts
type BridgePosition =
  | 'center'
  | 'middle'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
```

On mobile, edge/corner presets automatically center horizontally so the terminal remains usable on small screens.

## Overlay and outside click

No overlay is shown by default:

```ts
overlay: false
```

Enable dark/blur overlay:

```vue
<BridgeCLI v-model:open="open" position="center" overlay />
```

Enable outside-click close:

```vue
<BridgeCLI v-model:open="open" position="center" auto-close />
```

`autoClose` works with the default `center` position and all other position presets.

## Sizing

Only `width` is exposed:

```vue
<BridgeCLI v-model:open="open" width="720px" />
<BridgeCLI v-model:open="open" width="92vw" />
```

Bridge keeps the terminal mobile responsive internally.

## Layering

`zIndex` defaults to `50`:

```vue
<BridgeCLI v-model:open="open" position="bottom-right" :z-index="100" />
```

## Caret color

The input caret is customizable:

```vue
<BridgeCLI v-model:open="open" caret-color="#22d3ee" />
```

```tsx
<BridgeCLI open={open} onClose={() => setOpen(false)} caretColor="#22d3ee" />
```

```ts
createBridge({ caretColor: '#22d3ee' })
```

## Focus

The terminal focuses the input automatically when opened.

Disable it with:

```vue
<BridgeCLI v-model:open="open" :auto-focus="false" />
```

## Dragging

Dragging is enabled by default through `@blcklab/freedom`:

```vue
<BridgeCLI v-model:open="open" />
```

Disable dragging:

```vue
<BridgeCLI v-model:open="open" :draggable="false" />
```

## Commands

```ts
const commands = [
  {
    name: 'deploy',
    description: 'Deploy the app',
    action: async (args, cli) => {
      cli.writeInfo('Deploying...')
      await new Promise((resolve) => setTimeout(resolve, 500))
      return 'Done.'
    },
  },
]
```

Command actions receive:

```ts
(args: string[], cli: BridgeCLI) => string | void | Promise<string | void>
```

## Built-in commands

- `help`
- `clear`
- `cls`
- `reset`
- `echo`
- `history`

## Themes

Use a preset:

```vue
<BridgeCLI v-model:open="open" theme-preset="cobalt" />
```

Available presets:

- `night`
- `light`
- `cobalt`
- `carbon`

Override theme values:

```vue
<BridgeCLI
  v-model:open="open"
  :theme="{
    bg: 'rgba(0,0,0,.9)',
    prompt: '#4ade80',
    caret: '#22d3ee'
  }"
/>
```

## Slots

Vue slots:

```vue
<BridgeCLI v-model:open="open">
  <template #titlebar="{ close }">
    <div class="custom-titlebar">
      <span>My CLI</span>
      <button @click="close">Close</button>
    </div>
  </template>

  <template #line="{ line }">
    <div class="custom-line">{{ line.text }}</div>
  </template>
</BridgeCLI>
```

React slots are passed as functions:

```tsx
<BridgeCLI
  open={open}
  onClose={() => setOpen(false)}
  slots={{
    titlebar: ({ close }) => <button onClick={close}>Close</button>,
    line: (line) => <div>{line.text}</div>,
  }}
/>
```

## Engine API

```ts
cli.engine.write('Hello')
cli.engine.writeInfo('Info')
cli.engine.writeSuccess('Success')
cli.engine.writeError('Error')
cli.engine.run('help')
cli.engine.setInput('echo hello')
cli.engine.autocomplete()
```

## Build

```bash
npm install
npm run build
```

The build outputs `dist` through `tsup`.

## Publish

Because this is a scoped public package:

```bash
npm publish --access public
```

The package publishes only:

```json
{
  "files": ["dist", "README.md", "LICENSE"]
}
```

`.npmignore` is optional when `files` is set.

## Recommended release order

```bash
cd freedom
npm publish --access public

cd bridge
npm publish --access public
```

## License

MIT

### Stable first paint

Bridge waits until the terminal is measured and `@blcklab/freedom` is initialized before revealing it. This prevents the center-position flash where the terminal briefly appears from the left before snapping into place. The input still auto-focuses after the terminal is stable.

## Build note

Styles are injected automatically by the adapters through `injectBridgeStyles()`, so users do not need to import a CSS file.


### Terminal transparency

Bridge keeps the current theme transparency by default. Set `transparency` only when you want the terminal background to be more see-through while keeping the text fully readable.

```vue
<BridgeCLI v-model:open="open" :transparency="0.72" />
```

```tsx
<BridgeCLI open={open} onClose={() => setOpen(false)} transparency={0.72} />
```

```ts
createBridge({ transparency: 0.72 })
```

`1` keeps the current theme background, `0.7` makes the terminal glassier, and `0` makes only the terminal background fully transparent.


### Input readability

Bridge renders the real typed input separately from the ghost autocomplete text. The ghost layer only displays the remaining suggestion, so typed characters do not appear doubled or shadowed while typing.
