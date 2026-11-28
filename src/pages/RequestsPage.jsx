// My requests: status of each request. Approved ones get a token and can be downloaded until expiry.
import { useState } from 'react'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { formatDate, integrityText } from '../lib/format'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Countdown from '../components/Countdown'

function RequestRow({ r }) {
  const [msg, setMsg] = useState('')
  const active = r.status === 'approved' && new Date(r.expires_at) > new Date()

  async function open() {
    try {
      const { token } = await api.post(`/requests/${r.id}/token`)
      setMsg(integrityText(await api.download(r.file_id, r.files.name, token)))
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <tr>
      <td>{r.files.name}</td>
      <td><StatusBadge status={r.status} /></td>
      <td className="muted">{r.escalation_level ? `escalated ×${r.escalation_level}` : '-'}</td>
      <td>{r.expires_at ? <Countdown until={r.expires_at} /> : '-'}</td>
      <td className="muted">{formatDate(r.created_at)}</td>
      <td>
        {active && <button className="primary" onClick={open}>Get token & download</button>}
        {msg && <div className="small muted">{msg}</div>}
      </td>
    </tr>
  )
}

export default function RequestsPage() {
  const { data, error } = useLoad('/requests/mine')

  return (
    <>
      <PageHeader title="My requests" subtitle="Approved access comes as a time-limited token." />
      <section className="glass card">
        {error && <p className="note">{error}</p>}
        {data && !data.length && <p className="muted">You haven't requested any files.</p>}
        {data?.length > 0 && (
          <table>
            <thead><tr><th>File</th><th>Status</th><th>Escalation</th><th>Access</th><th>Requested</th><th></th></tr></thead>
            <tbody>{data.map((r) => <RequestRow key={r.id} r={r} />)}</tbody>
          </table>
        )}
      </section>
    </>
  )
}
