// Backend calls. Adds the login token to every request and turns errors into messages.
import { supabase } from './supabase'

const API = import.meta.env.VITE_API_URL

async function call(path, options = {}) {
  const { data } = await supabase.auth.getSession()
  const headers = { ...options.headers, Authorization: `Bearer ${data.session?.access_token}` }
  const res = await fetch(API + path, { ...options, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const detail = typeof body.detail === 'string' ? body.detail : `Request failed (${res.status})`
    throw new Error(detail)
  }
  return res
}

function send(method) {
  return async (path, body) => {
    const options = { method }
    if (body) {
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify(body)
    }
    return (await call(path, options)).json()
  }
}

function saveFile(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export const api = {
  get: send('GET'),
  post: send('POST'),
  patch: send('PATCH'),

  async upload(file) {
    const form = new FormData()
    form.append('file', file)
    return (await call('/files', { method: 'POST', body: form })).json()
  },

  // Returns the server's integrity check results.
  async download(fileId, name, token) {
    const headers = token ? { 'X-Access-Token': token } : {}
    const res = await call(`/files/${fileId}/download`, { headers })
    saveFile(await res.blob(), name)
    return { integrity: res.headers.get('X-Integrity'), signature: res.headers.get('X-Signature') }
  },

  // Health check. Also wakes the sleeping Render server.
  wake: () => fetch(API + '/').then((r) => r.ok).catch(() => false),
}
