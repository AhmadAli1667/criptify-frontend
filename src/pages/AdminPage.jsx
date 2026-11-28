// Admin (tier 3): change user tiers, run escalation now (for demos), full audit log.
import { useState } from 'react'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { TIERS } from '../lib/format'
import PageHeader from '../components/PageHeader'
import AuditTable from '../components/AuditTable'

export default function AdminPage() {
  const users = useLoad('/users')
  const audit = useLoad('/audit')
  const [msg, setMsg] = useState('')

  async function setTier(id, tier) {
    try {
      await api.patch(`/users/${id}/tier`, { tier: Number(tier) })
      users.reload()
      audit.reload()
    } catch (e) {
      setMsg(e.message)
    }
  }

  async function escalate() {
    try {
      const { escalated } = await api.post('/requests/escalate-now')
      setMsg(`${escalated} request(s) escalated`)
      audit.reload()
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <>
      <PageHeader title="Admin" subtitle="Users, escalation and the full audit trail." />

      <section className="glass card">
        <h2>Users</h2>
        <table>
          <thead><tr><th>Email</th><th>Tier</th></tr></thead>
          <tbody>
            {users.data?.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>
                  <select value={u.tier} onChange={(e) => setTier(u.id, e.target.value)}>
                    {Object.entries(TIERS).map(([t, name]) => <option key={t} value={t}>{t} · {name}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="glass card row">
        <button className="primary" onClick={escalate}>Run escalation now</button>
        <span className="muted">{msg || 'Moves overdue requests to the next tier.'}</span>
      </section>

      <section className="glass card">
        <div className="row spread">
          <h2>Audit log</h2>
          <button className="ghost" onClick={audit.reload}>Refresh</button>
        </div>
        {audit.error ? <p className="note">{audit.error}</p> : <AuditTable rows={audit.data} />}
      </section>
    </>
  )
}
