// Works out what the current user can do with a file: yours, locked, pending, unlocked, denied or expired.

export const ACCESS_LABELS = {
  yours: 'Yours',
  locked: '🔒 Locked',
  pending: '⏳ Pending',
  unlocked: '🔓 Unlocked',
  denied: '✕ Denied',
  expired: '⌛ Expired',
}

// Newest request per file id.
export function latestRequests(requests = []) {
  const byFile = {}
  for (const r of requests) {
    if (!byFile[r.file_id] || r.created_at > byFile[r.file_id].created_at) byFile[r.file_id] = r
  }
  return byFile
}

export function accessOf(file, request) {
  if (file.mine) return 'yours'
  if (!request) return 'locked'
  if (request.status !== 'approved') return request.status
  return new Date(request.expires_at) > new Date() ? 'unlocked' : 'expired'
}
