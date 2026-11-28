// Approvals: requests this user may decide (as owner, or as a higher tier after escalation).
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { formatDate } from '../lib/format'
import PageHeader from '../components/PageHeader'

export default function InboxPage() {
  const { data, error, reload } = useLoad('/requests/inbox')

  async function decide(id, approve) {
    try {
      await api.post(`/requests/${id}/decide`, { approve })
      reload()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <>
      <PageHeader title="Approvals" subtitle="Unanswered requests move to the next tier after 24 hours." />
      <section className="glass card">
        {error && <p className="note">{error}</p>}
        {data && !data.length && <p className="muted">Nothing waiting for you.</p>}
        {data?.length > 0 && (
          <table>
            <thead><tr><th>File</th><th>Requested by</th><th>Reason</th><th>Route</th><th>Since</th><th></th></tr></thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td>{r.files.name}</td>
                  <td>{r.requester.email}</td>
                  <td className="muted">{r.reason || '—'}</td>
                  <td>{r.escalation_level ? <span className="badge pending">tier {r.approver_tier}</span> : 'owner'}</td>
                  <td className="muted">{formatDate(r.created_at)}</td>
                  <td>
                    <div className="row">
                      <button className="primary" onClick={() => decide(r.id, true)}>Approve</button>
                      <button className="ghost" onClick={() => decide(r.id, false)}>Deny</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
