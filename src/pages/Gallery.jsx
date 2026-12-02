import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Check, X, ChevronLeft, ChevronRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'
import { WHATSAPP_NUMBER } from '../data'

const MEMORY_KEY = 'blooms-gallery-memories'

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
  const [memories, setMemories] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MEMORY_KEY)) || [] } catch { return [] }
  })
  const [shared, setShared] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    if (active === null) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowLeft') setActive(index => (index - 1 + photos.length) % photos.length)
      if (event.key === 'ArrowRight') setActive(index => (index + 1) % photos.length)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [active, photos.length])

  useEffect(() => () => {
    if (memoryPreview) URL.revokeObjectURL(memoryPreview)
  }, [memoryPreview])

  const move = direction => setActive(index => (index + direction + photos.length) % photos.length)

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
    if (!memoryFile) return

    const reader = new FileReader()
    reader.onload = async () => {
      const memory = {
        id: Date.now(),
        name: memoryForm.name,
        message: memoryForm.message,
        photo: reader.result,
        date: new Date().toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' })
      }

      const next = [memory, ...memories].slice(0, 6)
      setMemories(next)
      try { localStorage.setItem(MEMORY_KEY, JSON.stringify(next)) } catch {}

      const text = `Hello Blooms n Blossoms! I'd love to share a memory from my visit.\nName: ${memory.name}\nMemory: ${memory.message}\nPlease find my photo attached.`

      if (navigator.share && navigator.canShare?.({ files:[memoryFile] })) {
        try {
          await navigator.share({ title:'My Blooms n Blossoms memory', text, files:[memoryFile] })
        } catch (error) {
          if (error?.name !== 'AbortError') window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
        }
      } else {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
      }

      setShared(true)
      setMemoryForm({ name:'', message:'' })
      setMemoryFile(null)
      setMemoryPreview('')
      if (fileRef.current) fileRef.current.value = ''
    }
    reader.readAsDataURL(memoryFile)
  }

  return <>
    <PageHero title={<>Moments worth<br/><em>savouring.</em></>} text="A peek at the food, spaces and small moments that make us."/>
    <section className="gallery-grid section-pad">
      {photos.map((photo,i) => <button className={`gallery-item gallery-${i+1}`} key={photo.file} onClick={() => setActive(i)} aria-label={`View ${photo.title}`}><Photo src={`/images/gallery/${photo.file}`} alt={photo.title} label={photo.title}/><span className="gallery-caption"><strong>{photo.title}</strong><small>View photo</small></span></button>)}
    </section>

    <section className="memory-section section-pad">
      <div className="memory-heading">
        <div><span className="eyebrow">YOUR BLOOMS MOMENT</span><h2>Leave a little<br/><em>memory behind.</em></h2></div>
        <p>Share a photo from your visit. We'll review it before adding approved memories to our gallery.</p>
      </div>

      {memories.length > 0 && <div className="memory-grid" aria-label="Recently shared memories">
        {memories.map(memory => <article className="memory-card" key={memory.id}><img src={memory.photo} alt={`Memory from ${memory.name}`} /><div><strong>{memory.name}</strong><p>{memory.message}</p><small>{memory.date} · Shared on this device</small></div></article>)}
      </div>}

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
          <button className="button button-dark submit-button" type="submit" disabled={!memoryFile}>Share memory <ArrowRight size={17}/></button>
          {shared && <p className="form-hint"><Check size={15}/> Your memory is ready. If the share sheet did not open, choose WhatsApp and attach your photo manually.</p>}
        </div>
      </form>
    </section>

    {active !== null && <div className="preview-backdrop gallery-backdrop" role="presentation" onMouseDown={() => setActive(null)}>
      <section className="gallery-preview" role="dialog" aria-modal="true" aria-label={photos[active].title} onMouseDown={e => e.stopPropagation()}>
        <button className="preview-close icon-button" onClick={() => setActive(null)} aria-label="Close gallery"><X/></button>
        <button className="gallery-arrow gallery-prev" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft/></button>
        <img src={`/images/gallery/${photos[active].file}`} alt={photos[active].title}/>
        <button className="gallery-arrow gallery-next" onClick={() => move(1)} aria-label="Next photo"><ChevronRight/></button>
        <div className="gallery-preview-caption"><span className="eyebrow">{active + 1} / {photos.length}</span><h2>{photos[active].title}</h2><p>{photos[active].detail}</p></div>
      </section>
    </div>}
  </>
}
