// Small server indicator. Pinging on load wakes the sleeping Render server; click to ping again.
import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const LABELS = { waking: 'Waking server…', online: 'Server online', offline: 'Server offline' }

export default function ServerStatus() {
  const [state, setState] = useState('waking')

  function ping() {
    setState('waking')
    api.wake().then((ok) => setState(ok ? 'online' : 'offline'))
  }

  useEffect(ping, [])

  return (
    <button type="button" className={`server ${state}`} onClick={ping} title="Ping server">
      <span className="dot" /> {LABELS[state]}
    </button>
  )
}
