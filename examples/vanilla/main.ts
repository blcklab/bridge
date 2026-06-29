import { createBridge } from '@blcklab/bridge'

const cli = createBridge({
  hotkey: '`',
  commands: [{ name: 'greet', description: 'Say hello', action: () => 'Hello Vanilla!' }],
})

document.querySelector('#open')?.addEventListener('click', () => cli.open())
