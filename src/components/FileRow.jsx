// One file in the list. Owners download and view its audit; others request access.
import { useState } from 'react'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { formatDate, formatSize, integrityText } from '../lib/format'
import AuditTable from './AuditTable'
import RequestAccess from './RequestAccess'

function FileAudit({ fileId }) {
  const { data, error } = useLoad(`/files/${fileId}/audit`)
  return error ? <p className="note">{error}</p> : <AuditTable rows={data} />
}

export default function FileRow({ file }) {
  const [msg, setMsg] = useState('')
  const [showAudit, setShowAudit] = useState(false)

  async function download() {
    try {
      setMsg(integrityText(await api.download(file.id, file.name)))
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <>
      <tr>
        <td>{file.name} {file.mine && <span className="badge mine">yours</span>}</td>
        <td className="muted">{formatSize(file.size)}</td>
        <td className="muted">{formatDate(file.created_at)}</td>
        <td>
          <div className="row">
            {file.mine ? (
              <>
                <button onClick={download}>Download</button>
                <button className="ghost" onClick={() => setShowAudit(!showAudit)}>Audit</button>
              </>
            ) : (
              <RequestAccess fileId={file.id} />
            )}
          </div>
          {msg && <div className="small muted">{msg}</div>}
        </td>
      </tr>
      {showAudit && (
        <tr><td colSpan={4}><FileAudit fileId={file.id} /></td></tr>
      )}
    </>
  )
}
