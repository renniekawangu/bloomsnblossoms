import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Check, X, ChevronLeft, ChevronRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'
import { WHATSAPP_NUMBER } from '../data'
import { cloudinaryReady, compressImage, fetchApprovedMemories, uploadMemory } from '../cloudinary'

// Holds the visitor's own just-submitted photos (URL + text, no image data) so they appear instantly,
// even before the site's cached list of shared memories refreshes.
const MEMORY_KEY = 'blooms-gallery-mine'

export default function Gallery() {
  const photos = [
    { file:'gallery-1.jpg', title:'Café moments', detail:'A warm corner made for good conversation.' },
    { file:'gallery-2.jpg', title:'Inside Blooms', detail:'A welcoming space for slow days and easy catch-ups.' },
    { file:'gallery-3.jpg', title:'Coffee break', detail:'Thoughtfully prepared coffee, best enjoyed unhurried.' },
    { file:'gallery-4.jpg', title:'Fresh favourites', detail:'Simple bites with a little everyday happiness.' },
    { file:'gallery-5.jpg', title:'Around the café', detail:'Come in, settle down and make yourself at home.' },
    { file:'gallery-6.jpg', title:'Good things shared', detail:'Lovely food and moments worth savouring together.' }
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
  const fileRef = useRef(null)

  // Guest memories sit in the same grid as the café's own photos. Their details only show in the preview.
  const approvedIds = new Set(approved.map(memory => memory.publicId))
  const memories = [...mine.filter(memory => !approvedIds.has(memory.publicId)), ...approved]
  const items = [
    ...photos.map(photo => ({ key: photo.file, src: `/images/gallery/${photo.file}`, title: photo.title, detail: photo.detail })),
    ...memories.map(memory => ({ key: `memory-${memory.publicId}`, src: memory.photo, full: memory.full || memory.photo, isMemory: true, name: memory.name, message: memory.message, date: memory.date }))
  ]

  useEffect(() => {
    if (active === null) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowLeft') setActive(index => (index - 1 + items.length) % items.length)
      if (event.key === 'ArrowRight') setActive(index => (index + 1) % items.length)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [active, items.length])

  useEffect(() => {
    let cancelled = false
    fetchApprovedMemories().then(list => { if (!cancelled) setApproved(list) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => () => {
    if (memoryPreview) URL.revokeObjectURL(memoryPreview)
  }, [memoryPreview])

  const move = direction => setActive(index => (index + direction + items.length) % items.length)

  const updateMemory = event => setMemoryForm(old => ({ ...old, [event.target.name]: event.target.value }))

  const choosePhoto = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Please choose an image smaller than 5 MB.')
      event.target.value = ''
      return
    }
    setMemoryFile(file)
    setMemoryPreview(URL.createObjectURL(file))
  }

  const submitMemory = async event => {
    event.preventDefault()
    if (!memoryFile || sending) return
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
      const next = [memory, ...mine].slice(0, 6)
      setMine(next)
      try { localStorage.setItem(MEMORY_KEY, JSON.stringify(next)) } catch {}

      setShared({ name: memory.name })
      setMemoryForm({ name:'', message:'' })
      setMemoryFile(null)
      setMemoryPreview('')
      if (fileRef.current) fileRef.current.value = ''
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const whatsappNote = shared ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Blooms n Blossoms! I just shared a memory on your website. Name: ${shared.name}`)}` : ''

  return <>
    <PageHero title={<>Moments worth<br/><em>savouring.</em></>} text="A peek at the food, spaces and small moments that make us."/>
    <section className="gallery-grid section-pad">
      {items.map((item,i) => <button className={`gallery-item gallery-${i+1}`} key={item.key} onClick={() => setActive(i)} aria-label={item.isMemory ? 'View guest memory' : `View ${item.title}`}><Photo src={item.src} alt={item.isMemory ? 'Guest memory' : item.title} label={item.isMemory ? 'Guest memory' : item.title}/>{!item.isMemory && <span className="gallery-caption"><strong>{item.title}</strong><small>View photo</small></span>}</button>)}
    </section>

    <section className="memory-section section-pad">
      <div className="memory-heading">
        <div><span className="eyebrow">YOUR BLOOMS MOMENT</span><h2>Leave a little<br/><em>memory behind.</em></h2></div>
        <p>Share a photo from your visit and it will appear here for everyone to see.</p>
      </div>


      <form className="memory-form" onSubmit={submitMemory}>
        <div className="memory-upload" onClick={() => fileRef.current?.click()}>
          {memoryPreview ? <><img src={memoryPreview} alt="Selected memory preview"/><button type="button" className="memory-remove" onClick={event => { event.stopPropagation(); setMemoryFile(null); setMemoryPreview(''); if (fileRef.current) fileRef.current.value = '' }} aria-label="Remove selected photo"><X size={16}/></button></> : <><span className="memory-upload-icon"><Camera size={24}/></span><strong>Add your photo</strong><small>JPG or PNG · up to 5 MB</small></>}
        </div>
        <input ref={fileRef} className="memory-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} aria-label="Choose a photo"/>
        <div className="memory-fields">
          <span className="eyebrow">POST A MEMORY</span>
          <h3>Tell us about your moment.</h3>
          <label>Your name<input required name="name" value={memoryForm.name} onChange={updateMemory} placeholder="How should we credit you?" /></label>
          <label>Your memory<textarea required name="message" value={memoryForm.message} onChange={updateMemory} placeholder="A birthday, a coffee date, a quiet afternoon..." rows="4" /></label>
          <label className="memory-consent"><input type="checkbox" required/><span>I confirm this is my photo and I agree to it being shared with Blooms n Blossoms.</span></label>
          <button className="button button-dark submit-button" type="submit" disabled={!memoryFile || sending}>{sending ? 'Uploading…' : <>Share memory <ArrowRight size={17}/></>}</button>
          {error && <p className="form-hint" role="alert">{error}</p>}
          {shared && <p className="form-hint"><Check size={15}/> Thank you, {shared.name}! Your memory has been added to the gallery above. <a href={whatsappNote} target="_blank" rel="noopener noreferrer">Let us know on WhatsApp</a></p>}
        </div>
      </form>
    </section>

    {active !== null && <div className="preview-backdrop gallery-backdrop" role="presentation" onMouseDown={() => setActive(null)}>
      <section className="gallery-preview" role="dialog" aria-modal="true" aria-label={items[active].isMemory ? `Memory from ${items[active].name}` : items[active].title} onMouseDown={e => e.stopPropagation()}>
        <button className="preview-close icon-button" onClick={() => setActive(null)} aria-label="Close gallery"><X/></button>
        <button className="gallery-arrow gallery-prev" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft/></button>
        <img src={items[active].full || items[active].src} alt={items[active].isMemory ? `Memory from ${items[active].name}` : items[active].title}/>
        <button className="gallery-arrow gallery-next" onClick={() => move(1)} aria-label="Next photo"><ChevronRight/></button>
        <div className="gallery-preview-caption">
          <span className="eyebrow">{active + 1} / {items.length}</span>
          {items[active].isMemory
            ? <><h2>{items[active].name}</h2><p>{items[active].message}</p><small className="gallery-preview-date">Shared {items[active].date}</small></>
            : <><h2>{items[active].title}</h2><p>{items[active].detail}</p></>}
        </div>
      </section>
    </div>}
  </>
}
