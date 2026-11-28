// Login / sign-up screen (Supabase Auth). Also wakes the backend while you type.
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Animation from './Animation'
import Brand from './Brand'
import ServerStatus from './ServerStatus'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    const auth = supabase.auth
    const { data, error } = mode === 'login'
      ? await auth.signInWithPassword({ email, password })
      : await auth.signUp({ email, password })
    if (error) setMsg(error.message)
    else if (mode === 'signup' && !data.session) setMsg('Check your email to confirm, then log in.')
  }

  return (
    <div className="login">
      <form className="glass login-card" onSubmit={submit}>
        <Animation name="mascot" size={130} />
        <Brand />
        <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className="muted">Encrypted files. Shared permissions.</p>

        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        <button className="primary">{mode === 'login' ? 'Log in' : 'Sign up'}</button>

        {msg && <p className="note">{msg}</p>}
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'No account? Sign up' : 'Have an account? Log in'}
        </button>
        <ServerStatus />
      </form>
    </div>
  )
}
