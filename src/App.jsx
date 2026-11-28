// Root: shows Login until signed in, then the sidebar + the selected page.
import { useCallback, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { api } from './lib/api'
import Login from './components/Login'
import Sidebar from './components/Sidebar'
import FilesPage from './pages/FilesPage'
import RequestsPage from './pages/RequestsPage'
import InboxPage from './pages/InboxPage'
import BroadcastsPage from './pages/BroadcastsPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  const [session, setSession] = useState(null)
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState('files')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const loadMe = useCallback(() => {
    setError('')
    api.get('/users/me').then(setMe).catch((e) => {
      // A rejected login ends the session; anything else (server asleep) keeps you signed in.
      if (e.status === 401) supabase.auth.signOut()
      else setError(e.message)
    })
  }, [])

  useEffect(() => {
    setMe(null)
    setPage('files')
    if (userId) loadMe()
  }, [userId, loadMe])

  if (!session) return <Login />

  // Until the server answers, show the page with what the session already knows.
  const user = me || { email: session.user.email, tier: null }

  const pages = {
    files: <FilesPage />,
    requests: <RequestsPage />,
    inbox: <InboxPage />,
    broadcasts: <BroadcastsPage me={user} />,
    admin: <AdminPage />,
  }

  return (
    <div className="layout">
      <Sidebar me={user} page={page} setPage={setPage} />
      <main className="content">
        {error && (
          <div className="glass card row spread">
            <span className="note">{error}</span>
            <button onClick={loadMe}>Retry</button>
          </div>
        )}
        {pages[page]}
      </main>
    </div>
  )
}
