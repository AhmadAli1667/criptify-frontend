// Display helpers: tier names, sizes, dates, integrity text.

export const TIERS = { 1: 'Member', 2: 'Manager', 3: 'Admin' }

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

export const formatDate = (iso) => new Date(iso).toLocaleString()

export function integrityText({ integrity, signature }) {
  const hash = integrity === 'ok' ? '✓ Hash matches' : '✗ Hash mismatch'
  const sig = signature === 'valid' ? '✓ Signature valid' : '✗ Signature invalid'
  return `${hash} · ${sig}`
}
