import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { menuItems as defaultMenu, CAFE_LOCATION, OPENING_HOURS, WHATSAPP_NUMBER } from './data'

// Menu, opening hours, address, phone and WhatsApp number can be edited by the owner in a Google Sheet.
// The sheet's tabs are published as CSV (see CONTENT-SETUP.md). If the URLs below are not set, or the
// sheet can't be reached, the site falls back to the values in data.js.
const MENU_URL = import.meta.env.VITE_MENU_CSV_URL
const SETTINGS_URL = import.meta.env.VITE_SETTINGS_CSV_URL
const PROMOTIONS_URL = import.meta.env.VITE_PROMOTIONS_CSV_URL
const CACHE_KEY = 'blooms-content-v1'
const configured = Boolean(MENU_URL || SETTINGS_URL || PROMOTIONS_URL)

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

const resolvePromotionImage = value => {
  if (!value) return ''
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return ''
  return `/images/promotions/${value}`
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
      soldOut: /^(no|false|n|0|sold\s*out)$/i.test(row.available || ''),
      ingredients: row.ingredients || '',
      dietary: row.dietary || '',
      allergens: row.allergens || '',
      serving: row.serving || '',
      preparation: row.preparation || ''
    }]
  })
}


export function parsePromotions(text, now = new Date()) {
  return toObjects(parseCsv(text)).flatMap((row, i) => {
    if (!row.title || /^(no|false|0|off)$/i.test(row.active || 'yes')) return []
    const start = row.start_date ? new Date(`${row.start_date}T00:00:00`) : null
    const end = row.end_date ? new Date(`${row.end_date}T23:59:59`) : null
    if ((start && !Number.isNaN(start.getTime()) && now < start) || (end && !Number.isNaN(end.getTime()) && now > end)) return []
    return [{
      id: row.id || slug(row.title) || `promotion-${i}`,
      title: row.title,
      description: row.description || '',
      image: resolvePromotionImage(row.image),
      code: row.code || '',
      price: row.price || '',
      label: row.label || 'SPECIAL OFFER',
      terms: row.terms || '',
      startDate: row.start_date || '',
      endDate: row.end_date || '',
      ctaLabel: row.cta_label || 'Ask on WhatsApp',
      active: true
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

    Promise.allSettled([get(MENU_URL), get(SETTINGS_URL), get(PROMOTIONS_URL)]).then(([m, s, p]) => {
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
      if (p.status === 'fulfilled' && p.value) next.promotions = parsePromotions(p.value)
      if (next.menu || next.settings || next.promotions) {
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
      promotions: remote?.promotions || [],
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
