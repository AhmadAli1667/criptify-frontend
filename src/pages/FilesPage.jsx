// Files page: upload, browse all files (names visible, contents encrypted), open one for details.
import { useState } from 'react'
import { useLoad } from '../lib/useLoad'
import { latestRequests } from '../lib/access'
import PageHeader from '../components/PageHeader'
import UploadForm from '../components/UploadForm'
import FileRow from '../components/FileRow'
import FileDetails from '../components/FileDetails'
import Animation from '../components/Animation'

export default function FilesPage() {
  const { data: files, error, reload } = useLoad('/files')
  const { data: requests, reload: reloadRequests } = useLoad('/requests/mine')
  const [openId, setOpenId] = useState(null)

  const byFile = latestRequests(requests || [])
  const open = files?.find((f) => f.id === openId)

  return (
    <>
      <PageHeader title="Files" subtitle="Every file is AES-256 encrypted on the server. Only permissions are shared." />
      <UploadForm onUploaded={reload} />

      <section className="glass card">
        {error && <p className="note">{error}</p>}
        {files && !files.length && (
          <div className="empty"><Animation name="mascot" size={140} /><p className="muted">No files yet. Upload the first one.</p></div>
        )}
        {files?.length > 0 && (
          <table>
            <thead><tr><th>Name</th><th>Status</th><th>Size</th><th>Uploaded</th><th></th></tr></thead>
            <tbody>
              {files.map((f) => <FileRow key={f.id} file={f} request={byFile[f.id]} onOpen={() => setOpenId(f.id)} />)}
            </tbody>
          </table>
        )}
      </section>

      {open && (
        <FileDetails file={open} request={byFile[open.id]} onClose={() => setOpenId(null)} onChanged={reloadRequests} />
      )}
    </>
  )
}
