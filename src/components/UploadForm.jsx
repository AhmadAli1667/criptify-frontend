// Upload a file. The backend hashes, signs and AES-encrypts it before storing.
import { useState } from 'react'
import { api } from '../lib/api'

export default function UploadForm({ onUploaded }) {
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')

  async function submit(e) {
    e.preventDefault()
    const form = e.target
    setMsg('Encrypting & uploading…')
    try {
      await api.upload(file)
      setMsg(`✓ ${file.name} encrypted and stored`)
      form.reset()
      setFile(null)
      onUploaded()
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <form className="glass card row" onSubmit={submit}>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button className="primary" disabled={!file}>Upload</button>
      {msg && <span className="muted">{msg}</span>}
    </form>
  )
}
