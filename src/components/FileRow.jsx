// One file in the list. Click it to open its details; owners can also view its audit trail.
import { useState } from 'react'
import { useLoad } from '../lib/useLoad'
import { ACCESS_LABELS, accessOf } from '../lib/access'
import { formatDate, formatSize } from '../lib/format'
import AuditTable from './AuditTable'

function FileAudit({ fileId }) {
  const { data, error } = useLoad(`/files/${fileId}/audit`)
  return error ? <p className="note">{error}</p> : <AuditTable rows={data} />
}

export default function FileRow({ file, request, onOpen }) {
  const [showAudit, setShowAudit] = useState(false)
  const access = accessOf(file, request)

  return (
    <>
      <tr className="clickable" onClick={onOpen}>
        <td>{file.name}</td>
        <td><span className={`badge access ${access}`}>{ACCESS_LABELS[access]}</span></td>
        <td className="muted">{formatSize(file.size)}</td>
        <td className="muted">{formatDate(file.created_at)}</td>
        <td>
          {file.mine && (
            <button className="ghost" onClick={(e) => { e.stopPropagation(); setShowAudit(!showAudit) }}>Audit</button>
          )}
        </td>
      </tr>
      {showAudit && (
        <tr><td colSpan={5}><FileAudit fileId={file.id} /></td></tr>
      )}
    </>
  )
}
