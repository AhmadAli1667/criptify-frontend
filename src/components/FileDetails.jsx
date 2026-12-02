// Pop-up with a file's details and access status, and the action that fits:
// request a preview or a download, wait, open the preview, or download once.
import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { ACCESS_LABELS, MODE_LABELS, accessOf, canPreview } from '../lib/access'
import { formatDate, formatSize, integrityText } from '../lib/format'
import Animation from './Animation'
import Countdown from './Countdown'
import PreviewViewer from './PreviewViewer'

const ANIMATIONS = { locked: 'locked', pending: 'locked', denied: 'locked', expired: 'locked', used: 'success', unlocked: 'unlock', yours: 'mascot' }

function ModePicker({ mode, setMode, previewable }) {
  return (
    <div className="modes">
      <button className={mode === 'preview' ? 'mode on' : 'mode'} disabled={!previewable} onClick={() => setMode('preview')}>
        Preview<span>View in the app for a limited time</span>
      </button>
      <button className={mode === 'download' ? 'mode on' : 'mode'} onClick={() => setMode('download')}>
        Download<span>Get one copy, one time</span>
      </button>
    </div>
  )
}

export default function FileDetails({ file, request, onClose, onChanged }) {
  const access = accessOf(file, request)
  const previewable = canPreview(file.mime_type)
  const [mode, setMode] = useState(previewable ? 'preview' : 'download')
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [viewer, setViewer] = useState(null)

  useEffect(() => {
    if (viewer) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, viewer])

  async function run(action) {
    try {
      setMsg('')
      await action()
    } catch (e) {
      setMsg(e.message)
    }
  }

  const ask = () => run(async () => {
    await api.post('/requests', { file_id: file.id, reason, mode })
    onChanged()
  })

  const download = () => run(async () => {
    const token = file.mine ? undefined : (await api.post(`/requests/${request.id}/token`)).token
    setMsg(integrityText(await api.download(file.id, file.name, token)))
    setDone(true)
    onChanged()
  })

  const preview = () => run(async () => {
    if (file.mine) return setViewer({ token: undefined, until: null })
    const { token, expires_at } = await api.post(`/requests/${request.id}/token`)
    setViewer({ token, until: expires_at })
    onChanged()
  })

  if (viewer) {
    return <PreviewViewer file={file} token={viewer.token} until={viewer.until} onClose={() => setViewer(null)} />
  }

  const previewStarted = request?.access_mode === 'preview' && request.used_at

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
          {request && !file.mine && <><dt>Access</dt><dd>{MODE_LABELS[request.access_mode]}</dd></>}
          {access === 'unlocked' && (
            <><dt>{previewStarted ? 'Preview ends' : 'Use within'}</dt><dd><Countdown until={request.expires_at} /></dd></>
          )}
        </dl>

        {['locked', 'denied', 'expired', 'used'].includes(access) && (
          <div className="ask">
            {access === 'used' && <p className="small muted">You downloaded this file. Request it again for another copy.</p>}
            <ModePicker mode={mode} setMode={setMode} previewable={previewable} />
            <textarea rows={2} placeholder="Why do you need this file?" value={reason} onChange={(e) => setReason(e.target.value)} />
            <button className="primary" onClick={ask}>Request {mode}</button>
          </div>
        )}
        {access === 'pending' && <p className="muted">Request sent. You'll get access once it is approved.</p>}

        {access === 'unlocked' && request.access_mode === 'preview' && (
          <button className="primary" onClick={preview}>{previewStarted ? 'Reopen preview' : 'Start preview'}</button>
        )}
        {access === 'unlocked' && request.access_mode === 'download' && (
          <button className="primary" onClick={download}>Get token & download (one time)</button>
        )}
        {access === 'yours' && (
          <div className="row full">
            {previewable && <button className="ghost" onClick={preview}>Preview</button>}
            <button className="primary" onClick={download}>Download</button>
          </div>
        )}
        {msg && <p className="small muted">{msg}</p>}
      </div>
    </div>
  )
}
