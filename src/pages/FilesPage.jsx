// Files page: upload, and browse all files (names visible, contents encrypted).
import { useLoad } from '../lib/useLoad'
import PageHeader from '../components/PageHeader'
import UploadForm from '../components/UploadForm'
import FileRow from '../components/FileRow'

export default function FilesPage() {
  const { data: files, error, reload } = useLoad('/files')

  return (
    <>
      <PageHeader title="Files" subtitle="Every file is AES-256 encrypted on the server. Only permissions are shared." />
      <UploadForm onUploaded={reload} />

      <section className="glass card">
        {error && <p className="note">{error}</p>}
        {files && !files.length && <p className="muted">No files yet.</p>}
        {files?.length > 0 && (
          <table>
            <thead><tr><th>Name</th><th>Size</th><th>Uploaded</th><th>Actions</th></tr></thead>
            <tbody>{files.map((f) => <FileRow key={f.id} file={f} />)}</tbody>
          </table>
        )}
      </section>
    </>
  )
}
