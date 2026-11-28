// "Request access" control. The server picks the approver; the requester never sees who.
import { useState } from 'react'
import { api } from '../lib/api'

export default function RequestAccess({ fileId }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState('')

  async function send() {
    try {
      await api.post('/requests', { file_id: fileId, reason })
      setMsg('Request sent')
    } catch (e) {
      setMsg(e.message)
    }
  }

  if (msg) return <span className="muted small">{msg}</span>
  if (!open) return <button onClick={() => setOpen(true)}>Request access</button>

  return (
    <span className="row">
      <input placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
      <button className="primary" onClick={send}>Send</button>
    </span>
  )
}
