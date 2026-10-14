import { describe, expect, it } from 'vitest'
import { BridgeEngine, generateAsciiLogo } from '../src/core/index.js'

describe('Bridge', () => {
  it('runs commands', async () => {
    const cli = new BridgeEngine({
      showWelcome: false,
      commands: [{ name: 'hello', action: () => 'world' }],
    })

    await cli.run('hello')

    expect(cli.output.some((line) => line.text === 'world')).toBe(true)
  })

  it('supports aliases', async () => {
    const cli = new BridgeEngine({
      showWelcome: false,
      commands: [{ name: 'hello', aliases: ['hi'], action: () => 'ok' }],
    })

    await cli.run('hi')

    expect(cli.output.some((line) => line.text === 'ok')).toBe(true)
  })
})

describe('Bridge ASCII logo', () => {
  it('uses the SumiJS block font output', () => {
    expect(generateAsciiLogo('AV')).toEqual([
      ' ███  █   █',
      '█   █ █   █',
      '█████ █   █',
      '█   █  █ █',
      '█   █   █',
    ])
  })
})
