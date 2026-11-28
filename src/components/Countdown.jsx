// Live countdown until access expires.
import { useEffect, useState } from 'react'

export default function Countdown({ until }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const ms = new Date(until) - now
  if (ms <= 0) return <span className="badge denied">expired</span>

  const h = Math.floor(ms / 3600000)
  const m = Math.floor(ms / 60000) % 60
  const s = Math.floor(ms / 1000) % 60
  return <span className="badge approved">{h}h {m}m {s}s left</span>
}
