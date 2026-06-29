import { useState } from 'react'
import { reactBridge as BridgeCLI } from '@blcklab/bridge'

export function App() {
  const [open, setOpen] = useState(false)
  const commands = [{ name: 'greet', description: 'Say hello', action: () => 'Hello React!' }]

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Bridge</button>
      <BridgeCLI open={open} onClose={() => setOpen(false)} commands={commands}
        caretColor="#22d3ee" />
    </>
  )
}
