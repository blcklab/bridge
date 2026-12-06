<p align="center">
 <img
  src="https://cdn.jsdelivr.net/gh/blcklab/bridge@master/docs/logo.png"
  alt="Bridge logo"
  width="110"
/>
</p>

# Bridge

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/bridge?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/bridge?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/bridge/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/bridge?style=flat-square" alt="license" />
</p>

Bridge adds a terminal to your web app. Give it commands that call your app's own functions, and run them from a window you can drag, minimize, or make fullscreen. It works with vanilla JavaScript, React, and Vue, and loads its own styles.

## Install

```sh
npm install @blcklab/bridge
```

## Run your first command

In your browser app, create a terminal and give it a command.

```js
import { createBridge } from '@blcklab/bridge'

const bridge = createBridge({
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

Type `greet` and press Enter. Type `help` to see the available commands.

## Docs

- [React setup](https://github.com/blcklab/bridge/blob/master/docs/usage.md#react)
- [Vue setup](https://github.com/blcklab/bridge/blob/master/docs/usage.md#vue)
- [Commands, themes, and window options](https://github.com/blcklab/bridge/blob/master/docs/usage.md#commands)

## License

[MIT](https://github.com/blcklab/bridge/blob/master/LICENSE)
