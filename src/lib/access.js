// Works out what the current user can do with a file: yours, locked, pending, unlocked, used, denied or expired.

export const ACCESS_LABELS = {
  yours: 'Yours',
  locked: '🔒 Locked',
  pending: '⏳ Pending',
  unlocked: '🔓 Unlocked',
  used: '✓ Downloaded',
  denied: '✕ Denied',
  expired: '⌛ Expired',
}

export const MODE_LABELS = { download: 'Download once', preview: 'Preview in app' }

// File types the app's viewer can show. Matches PREVIEW_TYPES on the backend.
const PREVIEW_TYPES = ['text/', 'image/', 'video/', 'audio/', 'application/pdf', 'application/json']
export const canPreview = (mimeType = '') => PREVIEW_TYPES.some((t) => mimeType.startsWith(t))

// Newest request per file id.
export function latestRequests(requests = []) {
  const byFile = {}
  for (const r of requests) {
    if (!byFile[r.file_id] || r.created_at > byFile[r.file_id].created_at) byFile[r.file_id] = r
  }
  return byFile
}

export function accessOf(file, request) {
  if (file?.mine) return 'yours'
  if (!request) return 'locked'
  if (request.status !== 'approved') return request.status
  if (request.access_mode === 'download' && request.used_at) return 'used'
  return new Date(request.expires_at) > new Date() ? 'unlocked' : 'expired'
}
