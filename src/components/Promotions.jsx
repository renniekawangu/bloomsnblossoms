import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useContent } from '../content'
import Photo from './Photo'

const formatDate = value => {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-ZM', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export default function Promotions() {
  const { promotions, waLink } = useContent()
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setCurrent(index => index >= promotions.length ? 0 : index)
  }, [promotions.length])

  useEffect(() => {
    if (promotions.length < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const onVisibilityChange = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    const interval = window.setInterval(() => {
      setCurrent(index => (index + 1) % promotions.length)
    }, 5000)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [promotions.length, paused])

  if (!promotions?.length) return null

  const goTo = index => setCurrent((index + promotions.length) % promotions.length)
  const promo = promotions[current]
  const fallbackImages = ['/images/promotions/promotion.webp', '/images/promotions/promotion.webp']
  const promotionImage = promo.image || fallbackImages[current % fallbackImages.length]
  const dateLabel = promo.startDate && promo.endDate
    ? `${formatDate(promo.startDate)} – ${formatDate(promo.endDate)}`
    : promo.endDate
      ? `Until ${formatDate(promo.endDate)}`
      : promo.startDate
        ? `From ${formatDate(promo.startDate)}`
        : ''

  return <section className="promotions-section section-pad" aria-labelledby="promotions-title">
    <div className="promotions-heading"><span className="eyebrow"><Tag size={14}/> A LITTLE SOMETHING EXTRA</span><h2 id="promotions-title">Offers worth <em>sharing.</em></h2><p>Take a look at what's currently on at Blooms n Blossoms.</p></div>
    <div className="promotion-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}>
      <article className="promotion-card" key={promo.id} aria-live="polite">
        {promotionImage && <Photo src={promotionImage} alt={promo.title} label="Add a promotion photo" className="promotion-photo"/>}
        <div className="promotion-content">
          <span className="promotion-label">{promo.label}</span>
          <h3>{promo.title}</h3>
          {promo.description && <p>{promo.description}</p>}
          {promo.price && <p className="promotion-price">{promo.price}</p>}
          {promo.code && <p className="promotion-code">Use code <strong>{promo.code}</strong></p>}
          {dateLabel && <p className="promotion-date"><CalendarDays size={15} aria-hidden="true"/> {dateLabel}</p>}
          {promo.terms && <p className="promotion-terms">{promo.terms}</p>}
          <a className="under-link" href={waLink(`Hello Blooms n Blossoms! I would like to ask about: ${promo.title}${promo.code ? ` (Code: ${promo.code})` : ''}.`)} target="_blank" rel="noreferrer">{promo.ctaLabel} <ArrowUpRight size={16}/></a>
        </div>
      </article>
      {promotions.length > 1 && <>
        <button className="promotion-arrow promotion-arrow-prev" type="button" aria-label="Previous promotion" onClick={() => goTo(current - 1)}><ArrowLeft size={18}/></button>
        <button className="promotion-arrow promotion-arrow-next" type="button" aria-label="Next promotion" onClick={() => goTo(current + 1)}><ArrowRight size={18}/></button>
        <div className="promotion-indicators" aria-label="Choose promotion">{promotions.map((item, index) => <button key={item.id} type="button" className={index === current ? 'active' : ''} aria-label={`Show promotion ${index + 1}: ${item.title}`} aria-current={index === current ? 'true' : undefined} onClick={() => goTo(index)}/>)}</div>
      </>}
    </div>
  </section>
}
