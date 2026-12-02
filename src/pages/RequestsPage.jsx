// My requests: status of each request. Approved ones get a token: a download works once,
// a preview opens in the app's viewer until its time runs out.
import { useState } from 'react'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { ACCESS_LABELS, MODE_LABELS, accessOf } from '../lib/access'
import { formatDate, integrityText } from '../lib/format'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Countdown from '../components/Countdown'
import PreviewViewer from '../components/PreviewViewer'

function RequestRow({ r, onChanged }) {
  const [msg, setMsg] = useState('')
  const [viewer, setViewer] = useState(null)
  const access = accessOf(null, r)
  const file = { id: r.file_id, name: r.files.name, mime_type: r.files.mime_type }

  async function open() {
    try {
      const { token, expires_at } = await api.post(`/requests/${r.id}/token`)
      if (r.access_mode === 'preview') setViewer({ token, until: expires_at })
      else setMsg(integrityText(await api.download(r.file_id, r.files.name, token)))
      onChanged()
    } catch (e) {
      setMsg(e.message)
    }
  }

  const label = r.access_mode === 'preview' ? (r.used_at ? 'Reopen preview' : 'Start preview') : 'Get token & download'

  return (
    <tr>
      <td>{r.files.name}</td>
      <td className="muted">{MODE_LABELS[r.access_mode]}</td>
      <td>{access === 'used' ? <span className="badge used">{ACCESS_LABELS.used}</span> : <StatusBadge status={r.status} />}</td>
      <td className="muted">{r.escalation_level ? `escalated ×${r.escalation_level}` : '-'}</td>
      <td>{r.expires_at && access !== 'used' ? <Countdown until={r.expires_at} /> : '-'}</td>
      <td className="muted">{formatDate(r.created_at)}</td>
      <td>
        {access === 'unlocked' && <button className="primary" onClick={open}>{label}</button>}
        {msg && <div className="small muted">{msg}</div>}
        {viewer && <PreviewViewer file={file} token={viewer.token} until={viewer.until} onClose={() => setViewer(null)} />}
      </td>
    </tr>
  )
}

export default function RequestsPage() {
  const { data, error, reload } = useLoad('/requests/mine')

  return (
    <>
      <PageHeader title="My requests" subtitle="A download works once. A preview opens in the app for a limited time." />
      <section className="glass card">
        {error && <p className="note">{error}</p>}
        {data && !data.length && <p className="muted">You haven't requested any files.</p>}
        {data?.length > 0 && (
          <table>
            <thead><tr><th>File</th><th>Access</th><th>Status</th><th>Escalation</th><th>Time left</th><th>Requested</th><th></th></tr></thead>
            <tbody>{data.map((r) => <RequestRow key={r.id} r={r} onChanged={reload} />)}</tbody>
          </table>
        )}
      </section>
    </>
  )
}
