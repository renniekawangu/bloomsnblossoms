import { useEffect, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'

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

  const move = direction => setActive(index => (index + direction + photos.length) % photos.length)

  return <>
    <PageHero eyebrow="A LITTLE LOOK AROUND" title={<>Moments worth<br/><em>savouring.</em></>} text="A peek at the food, spaces and small moments that make us."/>
    <section className="gallery-grid section-pad">
      {photos.map((photo,i) => <button className={`gallery-item gallery-${i+1}`} key={photo.file} onClick={() => setActive(i)} aria-label={`View ${photo.title}`}><Photo src={`/images/gallery/${photo.file}`} alt={photo.title} label={photo.title}/><span className="gallery-caption"><strong>{photo.title}</strong><small>View photo</small></span></button>)}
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
