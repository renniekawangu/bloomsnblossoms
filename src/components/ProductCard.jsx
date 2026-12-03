import { useEffect, useRef, useState } from 'react'
import { Plus, Minus, X, ArrowRight } from 'lucide-react'
import Photo from './Photo'

const money = n => `K${Number(n).toFixed(2)}`

export default function ProductCard({ item, add, qty = 0, changeQty }) {
  const [preview, setPreview] = useState(false)
  const sold = Boolean(item.soldOut)
  const hasPhoto = Boolean(item.image && !/\.svg$/i.test(item.image))
  const closeRef = useRef(null)

  useEffect(() => {
    if (!preview) return
    const previous = document.activeElement
    closeRef.current?.focus()
    const onKeyDown = event => {
      if (event.key === 'Escape') setPreview(false)
      if (event.key === 'Tab') {
        const dialog = closeRef.current?.closest('[role=dialog]')
        const focusable = dialog ? [...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')] : []
        if (!focusable.length) return
        const first = focusable[0], last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('keydown', onKeyDown); previous?.focus?.() }
  }, [preview])

  return <>
    <article className="product-card">
      {hasPhoto && <button className="product-photo product-photo-button" onClick={() => setPreview(true)} aria-label={`Preview ${item.name}`}>
        <Photo src={item.image} alt={item.name} label="Product photo"/>
      </button>}
      <div className="product-info">
        {(sold || item.tag) && <span className="product-tag">{sold ? 'Sold out' : item.tag}</span>}
        <div className="product-title-row"><h3>{item.name}</h3><strong>{money(item.price)}</strong></div>
        <p>{item.description}</p>
        <div className="product-actions">
          <button className="text-button" aria-label={`View details for ${item.name}`} onClick={() => setPreview(true)}>View details <ArrowRight size={15}/></button>
          {qty > 0 ? <div className="card-stepper" aria-label={`${item.name}, quantity ${qty}`}>
            <button type="button" onClick={() => changeQty?.(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={14}/></button><strong>{qty}</strong><button type="button" onClick={() => changeQty?.(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={14}/></button>
          </div> : <button className="add-button" onClick={() => add(item)} disabled={sold}>{sold ? 'Sold out' : <>Add to order <Plus size={15}/></>}</button>}
        </div>
      </div>
    </article>

    {preview && <div className="preview-backdrop" role="presentation" onMouseDown={() => setPreview(false)}>
      <section className="menu-preview" role="dialog" aria-modal="true" aria-labelledby={`product-title-${item.id}`} aria-label={`${item.name} details`} onMouseDown={e => e.stopPropagation()}>
        <button ref={closeRef} className="preview-close icon-button" onClick={() => setPreview(false)} aria-label="Close preview"><X/></button>
        {hasPhoto && <div className="menu-preview-image"><Photo src={item.image} alt={item.name} label="Product photo"/></div>}
        <div className="menu-preview-copy">
          {(sold || item.tag) && <span className="product-tag">{sold ? 'Sold out' : item.tag}</span>}
          <span className="eyebrow">{item.category}</span>
          <h2 id={`product-title-${item.id}`}>{item.name}</h2>
          <strong className="menu-preview-price">{money(item.price)}</strong>
          <p>{item.description}</p>
          {item.ingredients && <div className="product-detail-block"><strong>What's in it</strong><p>{item.ingredients}</p></div>}
          {item.serving && <div className="product-detail-block"><strong>Serving</strong><p>{item.serving}</p></div>}
          {item.preparation && <div className="product-detail-block"><strong>Preparation</strong><p>{item.preparation}</p></div>}
          {item.dietary && <div className="product-detail-block"><strong>Dietary information</strong><p>{item.dietary}</p></div>}
          {item.allergens && <div className="product-detail-block"><strong>Allergen information</strong><p>{item.allergens}</p></div>}
          <p className="preview-note">Prepared fresh for you. Availability and final price should be confirmed with the café.</p>
          {qty > 0 ? <div className="card-stepper preview-stepper"><button type="button" onClick={() => changeQty?.(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={14}/></button><strong>{qty}</strong><button type="button" onClick={() => changeQty?.(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={14}/></button></div> : <button className="button button-dark" disabled={sold} onClick={() => { add(item); setPreview(false) }}>{sold ? 'Sold out' : <>Add to order <Plus size={16}/></>}</button>}
        </div>
      </section>
    </div>}
  </>
}
