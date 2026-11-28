// Broadcasts: guidelines from tier 2+ shown to everyone.
import { useState } from 'react'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { formatDate } from '../lib/format'
import PageHeader from '../components/PageHeader'

export default function BroadcastsPage({ me }) {
  const { data, error, reload } = useLoad('/broadcasts')
  const [message, setMessage] = useState('')

  async function post(e) {
    e.preventDefault()
    try {
      await api.post('/broadcasts', { message })
      setMessage('')
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <>
      <PageHeader title="Broadcasts" subtitle="Guidelines from managers and admins." />

      {me.tier >= 2 && (
        <form className="glass card" onSubmit={post}>
          <textarea rows={3} placeholder="Write a guideline for everyone…" value={message}
            onChange={(e) => setMessage(e.target.value)} required />
          <button className="primary">Broadcast</button>
        </form>
      )}

      {error && <p className="note">{error}</p>}
      {data && !data.length && <p className="muted">No broadcasts yet.</p>}
      {data?.map((b) => (
        <article key={b.id} className="glass card broadcast">
          <p>{b.message}</p>
          <div className="small muted">{b.profiles?.email} · {formatDate(b.created_at)}</div>
        </article>
      ))}
    </>
  )
}
