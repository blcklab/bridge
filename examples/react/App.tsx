import { useState } from 'react'
import { Bridge } from '@blcklab/bridge/react'

export function App() {
  const [open, setOpen] = useState(false)
  const commands = [{ name: 'greet', description: 'Say hello', action: () => 'Hello React!' }]

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Bridge</button>
      <Bridge open={open} onClose={() => setOpen(false)} commands={commands}
        caretColor="#22d3ee" />
    </>
  )
}
