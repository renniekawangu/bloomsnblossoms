import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Camera, Check, X, ChevronLeft, ChevronRight, Share2, Link as LinkIcon } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'
import { useContent } from '../content'
import { checkUploadAllowed, cloudinaryReady, compressImage, fetchApprovedMemories, recordUpload, uploadMemory } from '../cloudinary'

// Holds the visitor's own just-submitted photos (URL + text, no image data) so they appear instantly,
// even before the site's cached list of shared memories refreshes.
const MEMORY_KEY = 'blooms-gallery-mine'
const PAGE_SIZE = 12

export default function Gallery() {
  const { waLink } = useContent()
  const photos = [
    { file:'gallery-1.webp', title:'Café moments', detail:'A warm corner made for good conversation.' },
    { file:'gallery-2.webp', title:'Inside Blooms', detail:'A welcoming space for slow days and easy catch-ups.' },
    { file:'gallery-3.webp', title:'Coffee break', detail:'Thoughtfully prepared coffee, best enjoyed unhurried.' },
    { file:'gallery-4.webp', title:'Fresh favourites', detail:'Simple bites with a little everyday happiness.' },
    { file:'gallery-5.webp', title:'Around the café', detail:'Come in, settle down and make yourself at home.' },
    { file:'gallery-6.webp', title:'Good things shared', detail:'Lovely food and moments worth savouring together.' }
  ]
  const [active, setActive] = useState(null)
  const [memoryForm, setMemoryForm] = useState({ name:'', message:'' })
  const [memoryFile, setMemoryFile] = useState(null)
  const [memoryPreview, setMemoryPreview] = useState('')
  const [mine, setMine] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MEMORY_KEY)) || [] } catch { return [] }
  })
  const [approved, setApproved] = useState([])
  const [shared, setShared] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [shareCopied, setShareCopied] = useState(false)
  const [shareError, setShareError] = useState('')
  const fileRef = useRef(null)
  const honeyRef = useRef(null)
  const touchStart = useRef(null)
  const galleryDialogRef = useRef(null)
  const uploadSectionRef = useRef(null)

  // Guest memories sit in the same grid as the café's own photos. Their details only show in the preview.
  const approvedIds = new Set(approved.map(memory => memory.publicId))
  const memories = [...mine.filter(memory => !approvedIds.has(memory.publicId)), ...approved]
  const items = useMemo(() => {
    const caféPhotos = photos.map(photo => ({ key: photo.file, src: `/images/gallery/${photo.file}`, title: photo.title, detail: photo.detail }))
    const guestMemories = memories.slice(0, visible).map(memory => ({ key: `memory-${memory.publicId}`, publicId: memory.publicId, src: memory.photo, full: memory.full || memory.photo, isMemory: true, name: memory.name, message: memory.message, date: memory.date }))
    const communityStart = Math.min(3, caféPhotos.length)
    return [...caféPhotos.slice(0, communityStart), ...guestMemories, ...caféPhotos.slice(communityStart)]
  }, [mine, approved, visible])

  useEffect(() => {
    if (active === null) return
    const previous = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    galleryDialogRef.current?.querySelector('button')?.focus()
    const closeOnEscape = event => {
      if (event.key === 'Escape') closeGallery()
      if (event.key === 'ArrowLeft') setActive(index => (index - 1 + items.length) % items.length)
      if (event.key === 'ArrowRight') setActive(index => (index + 1) % items.length)
      if (event.key === 'Tab') {
        const focusable = galleryDialogRef.current ? [...galleryDialogRef.current.querySelectorAll('button:not([disabled]), a[href]')] : []
        if (!focusable.length) return
        const first = focusable[0], last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
      previous?.focus?.()
    }
  }, [active, items.length])

  useEffect(() => {
    let cancelled = false
    fetchApprovedMemories().then(list => { if (!cancelled) setApproved(list) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => () => {
    if (memoryPreview) URL.revokeObjectURL(memoryPreview)
  }, [memoryPreview])

  useEffect(() => {
    if (!items.length) return
    const params = new URLSearchParams(window.location.search)
    const photo = params.get('photo')
    const memory = params.get('memory')
    if (!photo && !memory) return
    const index = photo
      ? items.findIndex(item => item.key === photo)
      : items.findIndex(item => item.isMemory && item.publicId === memory)
    if (index >= 0) setActive(index)
  }, [items])

  useEffect(() => {
    if (active === null || !items[active]) return
    const item = items[active]
    const url = new URL(window.location.href)
    url.searchParams.delete('photo')
    url.searchParams.delete('memory')
    url.searchParams.set(item.isMemory ? 'memory' : 'photo', item.isMemory ? item.publicId : item.key)
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    setShareCopied(false)
    setShareError('')
  }, [active, items])

  const move = direction => setActive(index => (index + direction + items.length) % items.length)

  // Swipe left/right in the preview on phones.
  const onTouchStart = event => {
    const touch = event.touches[0]
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null
  }

  const onTouchEnd = event => {
    if (!touchStart.current) return
    const touch = event.changedTouches[0]
    if (!touch) {
      touchStart.current = null
      return
    }
    const dx = touch.clientX - touchStart.current.x
    const dy = touch.clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1)
    }
  }

  const closeGallery = () => {
    setActive(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('photo')
    url.searchParams.delete('memory')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  const getShareUrl = index => {
    const item = items[index]
    if (!item) return window.location.href
    const shareUrl = new URL('/api/share', window.location.origin)
    shareUrl.searchParams.set(item.isMemory ? 'memory' : 'photo', item.isMemory ? item.publicId : item.key)
    return shareUrl.toString()
  }

  const nativeShare = async () => {
    if (active === null) return
    const item = items[active]
    const title = item.isMemory ? `${item.name}'s Blooms memory` : item.title
    const text = item.isMemory
      ? `${item.message || 'A moment shared at Blooms n Blossoms.'}${item.date ? ` — ${item.date}` : ''}`
      : item.detail
    const url = getShareUrl(active)
    setShareError('')
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }

    try {
      await copyShareLink()
    } catch {
      setShareError('Sharing is unavailable. Please copy the address from your browser.')
    }
  }

  const copyShareLink = async () => {
    if (active === null) return
    const url = getShareUrl(active)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        const field = document.createElement('textarea')
        field.value = url
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        if (!document.execCommand('copy')) throw new Error('Copy failed')
        document.body.removeChild(field)
      }
      setShareCopied(true)
      setShareError('')
      window.setTimeout(() => setShareCopied(false), 2200)
    } catch {
      setShareError('Could not copy the link. Please copy the address from your browser.')
      throw new Error('Copy failed')
    }
  }

  const updateMemory = event => setMemoryForm(old => ({ ...old, [event.target.name]: event.target.value }))

  const showUploadForm = () => {
    uploadSectionRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    window.setTimeout(() => uploadSectionRef.current?.querySelector('h2')?.focus(), 450)
  }

  const choosePhoto = event => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('Please choose a photo (JPG, PNG or WebP).')
      event.target.value = ''
      return
    }
    // Photos are shrunk before upload, so phone photos are fine; this only blocks huge files.
    if (file.size > 15 * 1024 * 1024) {
      setError('That photo is too large. Please choose one under 15 MB.')
      event.target.value = ''
      return
    }
    setMemoryFile(file)
    setMemoryPreview(URL.createObjectURL(file))
  }

  const submitMemory = async event => {
    event.preventDefault()
    if (!memoryFile || sending) return
    const resetForm = () => {
      setMemoryForm({ name:'', message:'' })
      setMemoryFile(null)
      setMemoryPreview('')
      if (fileRef.current) fileRef.current.value = ''
    }
    // Hidden field that real visitors never see; bots tend to fill it in. Pretend success, upload nothing.
    if (honeyRef.current?.value) { setShared({ name: memoryForm.name }); resetForm(); return }
    const allowed = checkUploadAllowed()
    if (!allowed.ok) { setError(allowed.reason); return }
    if (!cloudinaryReady) { setError('Photo sharing is not set up yet. Please try again later.'); return }

    setSending(true)
    setError('')
    try {
      const blob = await compressImage(memoryFile)
      const { publicId, url, fullUrl } = await uploadMemory({ file: blob, name: memoryForm.name, message: memoryForm.message })
      const memory = {
        id: publicId,
        publicId,
        name: memoryForm.name,
        message: memoryForm.message,
        photo: url,
        full: fullUrl,
        date: new Date().toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' }),
        approved: true
      }
      recordUpload()
      const next = [memory, ...mine].slice(0, 6)
      setMine(next)
      try { localStorage.setItem(MEMORY_KEY, JSON.stringify(next)) } catch {}

      setShared({ name: memory.name })
      resetForm()
      window.setTimeout(() => {
        document.getElementById(`gallery-memory-${publicId}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' })
      }, 0)
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const whatsappNote = shared ? waLink(`Hello Blooms n Blossoms! I just shared a memory on your website. Name: ${shared.name}`) : ''

  useEffect(() => {
    const memoryId = new URLSearchParams(window.location.search).get('memory')
    if (!memoryId) return
    const memoryIndex = memories.findIndex(memory => memory.publicId === memoryId)
    if (memoryIndex >= visible) {
      setVisible(count => Math.max(count, Math.ceil((memoryIndex + 1) / PAGE_SIZE) * PAGE_SIZE))
    }
  }, [memories, visible])

  return <>
    <PageHero title={<>Moments worth<br/><em>savouring.</em></>} text="A peek at the food, spaces and small moments that make us.">
      <button type="button" className="button button-dark gallery-hero-action" onClick={showUploadForm}>Share your moment <Camera size={17}/></button>
    </PageHero>
    <section className="gallery-grid section-pad">
      {items.map((item,i) => <button id={item.isMemory ? `gallery-memory-${item.publicId}` : undefined} className={`gallery-item gallery-${i+1}${item.isMemory ? ' gallery-memory-item' : ''}`} key={item.key} onClick={() => setActive(i)} aria-label={item.isMemory ? `View memory shared by ${item.name}` : `View ${item.title}`}><Photo src={item.src} alt={item.isMemory ? `Memory shared by ${item.name}` : item.title} label={item.isMemory ? 'Guest memory' : item.title}/><span className="gallery-caption">{item.isMemory ? <strong>Shared by {item.name}</strong> : <strong>{item.title}</strong>}<small>{item.isMemory ? 'View memory' : 'View photo'}</small></span></button>)}
    </section>
    {memories.length > visible && <div className="gallery-more"><button className="button button-outline" onClick={() => setVisible(count => count + PAGE_SIZE)}>Load more memories <ArrowRight size={16}/></button></div>}

    <section className="memory-section section-pad" ref={uploadSectionRef} aria-labelledby="share-memory-title">
      <div className="memory-heading">
        <div><span className="eyebrow">YOUR BLOOMS MOMENT</span><h2 id="share-memory-title" tabIndex="-1">Leave a little<br/><em>memory behind.</em></h2></div>
        <p>Share a photo from your visit. Once uploaded, it joins our community gallery for everyone to enjoy.</p>
      </div>


      <form className="memory-form" onSubmit={submitMemory} aria-busy={sending}>
        <div className="memory-upload" onClick={() => fileRef.current?.click()}>
          {memoryPreview ? <><img src={memoryPreview} alt="Selected memory preview"/><button type="button" className="memory-remove" onClick={event => { event.stopPropagation(); setMemoryFile(null); setMemoryPreview(''); if (fileRef.current) fileRef.current.value = '' }} aria-label="Remove selected photo"><X size={16}/></button></> : <><span className="memory-upload-icon"><Camera size={24}/></span><strong>Add your photo</strong><small>JPG, PNG or WebP · up to 15 MB</small><button className="memory-choose button button-outline" type="button" onClick={event => { event.stopPropagation(); fileRef.current?.click() }}>Choose a photo</button></>}
        </div>
        <input ref={honeyRef} className="hp-field" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
        <input ref={fileRef} className="memory-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} aria-label="Choose a photo"/>
        <div className="memory-fields">
          <span className="eyebrow">POST A MEMORY</span>
          <h3>Tell us about your moment.</h3>
          <label>Your name<input required name="name" value={memoryForm.name} onChange={updateMemory} placeholder="How should we credit you?" /></label>
          <label>Your memory<textarea required name="message" value={memoryForm.message} onChange={updateMemory} placeholder="A birthday, a coffee date, a quiet afternoon..." rows="4" /></label>
          <label className="memory-consent"><input type="checkbox" required/><span>I confirm this is my photo and I agree to it being shared with Blooms n Blossoms.</span></label>
          <button className="button button-dark submit-button" type="submit" disabled={!memoryFile || sending}>{sending ? 'Uploading…' : <>Share memory <ArrowRight size={17}/></>}</button>
          <p className="memory-upload-status" role="status" aria-live="polite">{sending ? 'Preparing and uploading your photo…' : memoryFile ? 'Photo selected — add your note, then share it.' : 'Your photo will be compressed before upload to save mobile data.'}</p>
          {error && <p className="form-hint" role="alert">{error}</p>}
          {shared && <p className="form-hint"><Check size={15}/> Thank you, {shared.name}! Your memory has been added to the gallery above. <a href={whatsappNote} target="_blank" rel="noopener noreferrer">Let us know on WhatsApp</a></p>}
        </div>
      </form>
    </section>

    {active !== null && <div className="preview-backdrop gallery-backdrop" role="presentation" onMouseDown={closeGallery}>
      <section ref={galleryDialogRef} className="gallery-preview" role="dialog" aria-modal="true" aria-label={items[active].isMemory ? `Memory from ${items[active].name}` : items[active].title} onMouseDown={e => e.stopPropagation()} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button className="preview-close icon-button" onClick={closeGallery} aria-label="Close gallery"><X/></button>
        <button className="gallery-arrow gallery-prev" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft/></button>
        <img src={items[active].full || items[active].src} alt={items[active].isMemory ? `Memory from ${items[active].name}` : items[active].title}/>
        <button className="gallery-arrow gallery-next" onClick={() => move(1)} aria-label="Next photo"><ChevronRight/></button>
        <div className="gallery-preview-caption">
          <span className="eyebrow">{active + 1} / {items.length}</span>
          {items[active].isMemory
            ? <><h2>{items[active].name}</h2><p>{items[active].message}</p><small className="gallery-preview-date">Shared {items[active].date}</small><a className="gallery-report" href={waLink(`Hello Blooms n Blossoms! I’d like to report a photo in the gallery (ref: ${items[active].publicId}).`)} target="_blank" rel="noopener noreferrer">Report this photo</a></>
            : <><h2>{items[active].title}</h2><p>{items[active].detail}</p></>}
          <div className="gallery-share-actions" aria-label="Share this gallery item">
            <button type="button" className="gallery-share-button" onClick={nativeShare}><Share2 size={15}/> Share</button>
            <button type="button" className="gallery-share-button gallery-copy-button" onClick={copyShareLink}><LinkIcon size={15}/> {shareCopied ? 'Copied' : 'Copy link'}</button>
          </div>
          <span className="gallery-share-status" role="status" aria-live="polite">{shareCopied ? 'Link copied to clipboard.' : shareError}</span>
        </div>
      </section>
    </div>}
  </>
}
