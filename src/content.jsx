import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { menuItems as defaultMenu, CAFE_LOCATION, OPENING_HOURS, WHATSAPP_NUMBER } from './data'

// Menu, opening hours, address, phone and WhatsApp number can be edited by the owner in a Google Sheet.
// The sheet's tabs are published as CSV (see CONTENT-SETUP.md). If the URLs below are not set, or the
// sheet can't be reached, the site falls back to the values in data.js.
const MENU_URL = import.meta.env.VITE_MENU_CSV_URL
const SETTINGS_URL = import.meta.env.VITE_SETTINGS_CSV_URL
const CACHE_KEY = 'blooms-content-v1'
const configured = Boolean(MENU_URL || SETTINGS_URL)

// Small CSV parser: handles quoted fields, commas and line breaks inside quotes, and "" escapes.
export function parseCsv(text) {
  const rows = []
  let row = [], cell = '', quoted = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(cell); cell = ''
      rows.push(row); row = []
    } else cell += c
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows
}

const toObjects = rows => {
  if (!rows.length) return []
  const header = rows[0].map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))
  return rows.slice(1)
    .filter(r => r.some(c => c.trim()))
    .map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])))
}

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// "coffee.webp" -> /images/products/coffee.webp ; full http(s) links and /paths are used as they are.
const resolveImage = value => {
  if (!value) return ''
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return ''
  return `/images/products/${value}`
}

export function parseMenu(text) {
  const seen = new Set()
  return toObjects(parseCsv(text)).flatMap((row, i) => {
    const price = parseFloat(String(row.price).replace(/[^0-9.]/g, ''))
    if (!row.name || !Number.isFinite(price)) return []
    let id = slug(row.name) || `item-${i}`
    if (seen.has(id)) id = `${id}-${i}`
    seen.add(id)
    return [{
      id,
      name: row.name,
      category: row.category || 'Other',
      description: row.description || '',
      price,
      image: resolveImage(row.image),
      tag: row.tag || '',
      soldOut: /^(no|false|n|0|sold\s*out)$/i.test(row.available || '')
    }]
  })
}

export function parseSettings(text) {
  const map = {}
  toObjects(parseCsv(text)).forEach(r => {
    if (r.key) map[r.key.toLowerCase().replace(/\s+/g, '_')] = r.value
  })
  return map
}

const readCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)) } catch { return null }
}

const ContentContext = createContext(null)

export function ContentProvider({ children }) {
  const [remote, setRemote] = useState(readCache)
  const [settled, setSettled] = useState(!configured)

  useEffect(() => {
    if (!configured) return
    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const get = url => url
      ? fetch(url, { signal: controller.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.text() })
      : Promise.resolve(null)

    Promise.allSettled([get(MENU_URL), get(SETTINGS_URL)]).then(([m, s]) => {
      if (cancelled) return
      const next = { ...(readCache() || {}) }
      if (m.status === 'fulfilled' && m.value) {
        const menu = parseMenu(m.value)
        if (menu.length) next.menu = menu
      }
      if (s.status === 'fulfilled' && s.value) {
        const settings = parseSettings(s.value)
        if (Object.keys(settings).length) next.settings = settings
      }
      if (next.menu || next.settings) {
        setRemote(next)
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)) } catch {}
      }
      setSettled(true)
    })

    return () => { cancelled = true; clearTimeout(timer); controller.abort() }
  }, [])

  const value = useMemo(() => {
    const settings = remote?.settings || {}
    const menuItems = remote?.menu ?? defaultMenu
    const digits = (settings.whatsapp_number || '').replace(/\D/g, '')
    const whatsapp = digits.length >= 9 && digits.length <= 15 ? digits : WHATSAPP_NUMBER
    const hours = settings.opening_hours || OPENING_HOURS
    return {
      menuItems,
      categories: ['All', ...new Set(menuItems.map(i => i.category))],
      // True while the very first visit is still waiting for the sheet (so sample prices never flash).
      loading: Boolean(MENU_URL) && !remote?.menu && !settled,
      live: Boolean(remote?.menu),
      liveSettings: Boolean(remote?.settings),
      hoursLines: hours.split('|').map(s => s.trim()).filter(Boolean),
      hasHours: Boolean(settings.opening_hours),
      location: settings.location || CAFE_LOCATION,
      hasLocation: Boolean(settings.location),
      phone: settings.phone || '',
      whatsapp,
      waLink: message => `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`
    }
  }, [remote, settled])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
