// Audit log table. Failures and suspicious activity are highlighted.
import { formatDate } from '../lib/format'

const ALERTS = ['SUSPICIOUS', 'INVALID_TOKEN', 'RATE_LIMITED', 'INTEGRITY_FAILED', 'ACCESS_DENIED']

export default function AuditTable({ rows }) {
  if (!rows) return <p className="muted">Loading…</p>
  if (!rows.length) return <p className="muted">No activity yet.</p>

  return (
    <table>
      <thead>
        <tr><th>Time</th><th>Action</th><th>User</th><th>File</th><th>Detail</th></tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className={ALERTS.includes(r.action) ? 'alert' : ''}>
            <td className="muted">{formatDate(r.created_at)}</td>
            <td><code>{r.action}</code></td>
            <td>{r.profiles?.email || '—'}</td>
            <td>{r.files?.name || '—'}</td>
            <td className="muted">{r.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
