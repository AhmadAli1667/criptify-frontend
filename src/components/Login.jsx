// Login / sign-up screen (Supabase Auth). Also wakes the backend while you type.
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Brand from './Brand'
import ServerStatus from './ServerStatus'

function EyeIcon({ open }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  )
}

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
        <Brand />
        <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className="muted">Encrypted files. Shared permissions.</p>

        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <div className="password">
          <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} minLength={6} required />
          <button type="button" className="eye" onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}>
            <EyeIcon open={!showPassword} />
          </button>
        </div>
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
