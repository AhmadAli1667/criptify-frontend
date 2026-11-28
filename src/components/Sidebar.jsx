// Left navigation: brand, pages (Admin only for tier 3), current user, logout.
import { supabase } from '../lib/supabase'
import { TIERS } from '../lib/format'
import ServerStatus from './ServerStatus'

const PAGES = [
  { id: 'files', label: 'Files' },
  { id: 'requests', label: 'My requests' },
  { id: 'inbox', label: 'Approvals' },
  { id: 'broadcasts', label: 'Broadcasts' },
  { id: 'admin', label: 'Admin', tier: 3 },
]

export default function Sidebar({ me, page, setPage }) {
  return (
    <aside className="sidebar glass">
      <div className="brand">SECURE<span>·</span>SHARE</div>

      <nav>
        {PAGES.filter((p) => !p.tier || me.tier >= p.tier).map((p) => (
          <button key={p.id} className={page === p.id ? 'nav active' : 'nav'} onClick={() => setPage(p.id)}>
            {p.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <ServerStatus />
        <div className="user">
          <div className="avatar">{me.email[0].toUpperCase()}</div>
          <div>
            <div className="user-email">{me.email}</div>
            <div className="muted small">{me.tier ? `Tier ${me.tier} · ${TIERS[me.tier]}` : 'Loading tier…'}</div>
          </div>
        </div>
        <button className="ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
      </div>
    </aside>
  )
}
