import { describe, expect, it } from 'vitest'
import { BridgeCLI } from '../src/core/engine.js'

describe('BridgeCLI', () => {
  it('runs commands', async () => {
    const cli = new BridgeCLI({
      showWelcome: false,
      commands: [{ name: 'hello', action: () => 'world' }],
    })

    await cli.run('hello')

    expect(cli.output.some((line) => line.text === 'world')).toBe(true)
  })

  it('supports aliases', async () => {
    const cli = new BridgeCLI({
      showWelcome: false,
      commands: [{ name: 'hello', aliases: ['hi'], action: () => 'ok' }],
    })

    await cli.run('hi')

    expect(cli.output.some((line) => line.text === 'ok')).toBe(true)
  })
})
