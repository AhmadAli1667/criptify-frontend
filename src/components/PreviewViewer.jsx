// Read-only, time-limited viewer. Shows a file inside the app with the viewer's email as a watermark,
// blocks saving, copying and printing where the browser allows, and closes itself when time runs out.
import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { supabase } from '../lib/supabase'
import { integrityText } from '../lib/format'
import Countdown from './Countdown'

const isText = (type) => type.startsWith('text/') || type === 'application/json'
const BLOCKED_KEYS = ['s', 'p', 'c', 'u', 'a']

function Content({ file, url, text }) {
  const type = file.mime_type
  if (text !== null) return <pre className="preview-text">{text}</pre>
  if (!url) return <p className="muted">Decrypting…</p>
  if (type.startsWith('image/')) return <img className="preview-media" src={url} alt={file.name} draggable={false} />
  if (type.startsWith('video/')) {
    return <video className="preview-media" src={url} controls controlsList="nodownload" disablePictureInPicture />
  }
  if (type.startsWith('audio/')) return <audio src={url} controls controlsList="nodownload" />
  return <iframe className="preview-frame" src={`${url}#toolbar=0&navpanes=0`} title={file.name} />
}

export default function PreviewViewer({ file, token, until, onClose }) {
  const [url, setUrl] = useState(null)
  const [text, setText] = useState(null)
  const [msg, setMsg] = useState('')
  const [email, setEmail] = useState('')

  // Decrypt on the server, then hold the file only in memory.
  useEffect(() => {
    let objectUrl = null
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email || ''))
    api.preview(file.id, token)
      .then(async (res) => {
        setMsg(integrityText(res))
        if (isText(file.mime_type)) setText(await res.blob.text())
        else setUrl((objectUrl = URL.createObjectURL(res.blob)))
      })
      .catch((e) => setMsg(e.message))
    return () => objectUrl && URL.revokeObjectURL(objectUrl)
  }, [file, token])

  // Close when the preview time is up.
  useEffect(() => {
    if (!until) return
    const timer = setTimeout(onClose, new Date(until) - Date.now())
    return () => clearTimeout(timer)
  }, [until, onClose])

  // Block save, print, copy, view-source and select-all shortcuts.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if ((e.ctrlKey || e.metaKey) && BLOCKED_KEYS.includes(e.key.toLowerCase())) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const block = (e) => e.preventDefault()

  return (
    <div className="overlay preview-overlay" onContextMenu={block} onCopy={block} onDragStart={block}>
      <div className="glass preview">
        <div className="preview-bar">
          <strong>{file.name}</strong>
          <span className="badge pending">Read only</span>
          {until && <Countdown until={until} />}
          <button className="ghost" onClick={onClose}>Close</button>
        </div>
        <div className="preview-body">
          <Content file={file} url={url} text={text} />
          <div className="watermark" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => <span key={i}>{email}</span>)}
          </div>
        </div>
        {msg && <p className="small muted">{msg}</p>}
      </div>
    </div>
  )
}
