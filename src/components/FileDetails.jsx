// Pop-up with a file's details and access status, and the action that fits:
// request permission, wait, or get a token and download.
import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { ACCESS_LABELS, accessOf } from '../lib/access'
import { formatDate, formatSize, integrityText } from '../lib/format'
import Animation from './Animation'
import Countdown from './Countdown'

const ANIMATIONS = { locked: 'locked', pending: 'locked', denied: 'locked', expired: 'locked', unlocked: 'unlock', yours: 'mascot' }

export default function FileDetails({ file, request, onClose, onChanged }) {
  const access = accessOf(file, request)
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function run(action) {
    try {
      setMsg('')
      await action()
    } catch (e) {
      setMsg(e.message)
    }
  }

  const ask = () => run(async () => {
    await api.post('/requests', { file_id: file.id, reason })
    onChanged()
  })

  const download = () => run(async () => {
    const token = file.mine ? undefined : (await api.post(`/requests/${request.id}/token`)).token
    setMsg(integrityText(await api.download(file.id, file.name, token)))
    setDone(true)
  })

  return (
    <div className="overlay" onClick={onClose}>
      <div className="glass modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">✕</button>

        <Animation key={done ? 'success' : access} name={done ? 'success' : ANIMATIONS[access]} size={110} loop={!done} />
        <h2 className="modal-title">{file.name}</h2>
        <span className={`badge access ${access}`}>{ACCESS_LABELS[access]}</span>

        <dl className="details">
          <dt>Type</dt><dd>{file.mime_type}</dd>
          <dt>Size</dt><dd>{formatSize(file.size)}</dd>
          <dt>Uploaded</dt><dd>{formatDate(file.created_at)}</dd>
          <dt>Owner</dt><dd>{file.mine ? 'You' : 'Hidden. The server routes your request'}</dd>
          <dt>Protection</dt><dd>AES-256-GCM · RSA signature · SHA-256</dd>
          {access === 'unlocked' && <><dt>Access ends</dt><dd><Countdown until={request.expires_at} /></dd></>}
        </dl>

        {['locked', 'denied', 'expired'].includes(access) && (
          <div className="ask">
            <textarea rows={2} placeholder="Why do you need this file?" value={reason} onChange={(e) => setReason(e.target.value)} />
            <button className="primary" onClick={ask}>Request permission</button>
          </div>
        )}
        {access === 'pending' && <p className="muted">Request sent. You'll get access once it is approved.</p>}
        {(access === 'unlocked' || access === 'yours') && (
          <button className="primary" onClick={download}>{file.mine ? 'Download' : 'Get token & download'}</button>
        )}
        {msg && <p className="small muted">{msg}</p>}
      </div>
    </div>
  )
}
