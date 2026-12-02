import PageHero from '../components/PageHero'
import Photo from '../components/Photo'

export default function Gallery() {
  const photos = ['gallery-1.jpg','gallery-2.jpg','gallery-3.jpg','gallery-4.jpg','gallery-5.jpg','gallery-6.jpg']
  return <>
    <PageHero eyebrow="A LITTLE LOOK AROUND" title={<>Moments worth<br/><em>savouring.</em></>} text="A peek at the food, spaces and small moments that make us."/>
    <section className="gallery-grid section-pad">{photos.map((p,i) => <div className={`gallery-item gallery-${i+1}`} key={p}><Photo src={`/images/gallery/${p}`} alt={`Café gallery ${i+1}`} label={`Gallery photo ${i+1}`}/></div>)}</section>
  </>
}
