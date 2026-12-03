// Cloudinary client-side helpers for the gallery "memories" feature.
// Set these two values in .env (locally) and in Vercel → Settings → Environment Variables.
const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export const cloudinaryReady = Boolean(CLOUD && PRESET)

// Every upload is tagged APPROVED_TAG and shows on the site automatically (no manual approval).
// To take a photo down, delete it (or remove the tag) in the Cloudinary Media Library.
export const APPROVED_TAG = 'memory_approved'

// Shrinks the photo before upload: saves Cloudinary storage and visitors' mobile data.
export async function compressImage(file, maxSize = 1600, quality = 0.82) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Could not read that image.'))
      image.src = url
    })
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
    return blob && blob.size < file.size ? blob : file
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Simple per-device limits so one person can't flood the gallery. These are speed bumps, not real security:
// someone determined can bypass them, so also use the Cloudinary-side protections in CONTENT-SETUP.md.
const LOG_KEY = 'blooms-upload-log'
const DAY = 24 * 60 * 60 * 1000
const MAX_PER_DAY = 3
const MIN_GAP = 30 * 1000

const readLog = () => {
  try { return (JSON.parse(localStorage.getItem(LOG_KEY)) || []).filter(t => Date.now() - t < DAY) } catch { return [] }
}

export function checkUploadAllowed() {
  const log = readLog()
  if (log.length >= MAX_PER_DAY) return { ok: false, reason: 'You’ve shared a few memories today. Please come back tomorrow to share more.' }
  if (log.length && Date.now() - log[log.length - 1] < MIN_GAP) return { ok: false, reason: 'Please wait a moment before sharing another photo.' }
  return { ok: true }
}

export function recordUpload() {
  try { localStorage.setItem(LOG_KEY, JSON.stringify([...readLog(), Date.now()])) } catch {}
}

// Cloudinary context values must escape "=" and "|".
const esc = value => String(value).replace(/([=|\\])/g, '\\$1')

export async function uploadMemory({ file, name, message }) {
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', PRESET)
  body.append('tags', APPROVED_TAG)
  body.append('context', `name=${esc(name.slice(0, 60))}|message=${esc(message.slice(0, 300))}`)
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data?.error?.message || 'Upload failed.')
  return {
    publicId: data.public_id,
    url: imageUrl(data.public_id, data.version, data.format),
    fullUrl: imageUrl(data.public_id, data.version, data.format, 1600)
  }
}

export const imageUrl = (publicId, version, format, width = 800) =>
  `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_${width}/v${version}/${publicId}.${format}`

// Gallery memories are loaded from a same-origin API. This avoids exposing Cloudinary
// credentials and avoids the public tagged-resource list returning 401.
export async function fetchApprovedMemories() {
  // The API reads memories from Cloudinary on the server, so this should work even
  // when an upload preset has not been configured for an individual browser.
  try {
    const response = await fetch('/api/memories', { headers: { Accept: 'application/json' } })
    if (!response.ok) return []
    const { resources = [] } = await response.json()
    return resources
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(r => {
        const ctx = r.context?.custom ?? r.context ?? {}
        const secureUrl = r.secure_url
          || (CLOUD ? imageUrl(r.public_id, r.version, r.format) : '')
        const fullUrl = secureUrl
          ? secureUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_1600/')
          : secureUrl
        return {
          id: r.public_id,
          publicId: r.public_id,
          name: ctx.name || 'A Blooms guest',
          message: ctx.message || '',
          photo: secureUrl,
          full: fullUrl,
          date: new Date(r.created_at).toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' }),
          approved: true
        }
      })
  } catch {
    return []
  }
}
