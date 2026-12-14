async function call(method, url, { json, raw, type } = {}) {
  const headers = { 'X-Requested-With': 'fetch' }
  let body
  if (json) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  } else if (raw) {
    headers['Content-Type'] = type
    body = raw
  }
  const res = await fetch(url, { method, headers, body, credentials: 'same-origin' })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw Object.assign(new Error(data.error || res.statusText), { status: res.status })
  }
  return res.json()
}

export const api = {
  content: () => call('GET', '/api/content'),
  requestCode: (email) => call('POST', '/api/auth/request', { json: { email } }),
  verify: (email, code) => call('POST', '/api/auth/verify', { json: { email, code } }),
  logout: () => call('POST', '/api/auth/logout'),
  savePhotos: (tripId, photos) => call('PUT', `/api/admin/trips/${tripId}/photos`, { json: { photos } }),
  upload: (file) => call('POST', '/api/admin/uploads', { raw: file, type: file.type }),
}
