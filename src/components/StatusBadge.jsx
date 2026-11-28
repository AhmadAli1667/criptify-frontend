// Coloured pill for a request status: pending / approved / denied.
export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{status}</span>
}
