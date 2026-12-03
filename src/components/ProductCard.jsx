import { useState } from 'react'
import { Plus, X, ArrowRight } from 'lucide-react'
import Photo from './Photo'

const money = n => `K${Number(n).toFixed(2)}`

export default function ProductCard({ item, add }) {
  const [preview, setPreview] = useState(false)
  const sold = Boolean(item.soldOut)

  return <>
    <article className="product-card">
      <button className="product-photo product-photo-button" onClick={() => setPreview(true)} aria-label={`Preview ${item.name}`}>
        <Photo src={item.image} alt={item.name} label="Product photo"/>
      </button>
      <div className="product-info">
        {(sold || item.tag) && <span className="product-tag">{sold ? 'Sold out' : item.tag}</span>}
        <div className="product-title-row"><h3>{item.name}</h3><strong>{money(item.price)}</strong></div>
        <p>{item.description}</p>
        <div className="product-actions">
          <button className="text-button" onClick={() => setPreview(true)}>View details <ArrowRight size={15}/></button>
          <button className="text-button" onClick={() => add(item)} disabled={sold}>{sold ? 'Sold out' : <>Add to order <Plus size={15}/></>}</button>
        </div>
      </div>
    </article>

    {preview && <div className="preview-backdrop" role="presentation" onMouseDown={() => setPreview(false)}>
      <section className="menu-preview" role="dialog" aria-modal="true" aria-label={`${item.name} details`} onMouseDown={e => e.stopPropagation()}>
        <button className="preview-close icon-button" onClick={() => setPreview(false)} aria-label="Close preview"><X/></button>
        <div className="menu-preview-image"><Photo src={item.image} alt={item.name} label="Product photo"/></div>
        <div className="menu-preview-copy">
          {(sold || item.tag) && <span className="product-tag">{sold ? 'Sold out' : item.tag}</span>}
          <span className="eyebrow">{item.category}</span>
          <h2>{item.name}</h2>
          <strong className="menu-preview-price">{money(item.price)}</strong>
          <p>{item.description}</p>
          <p className="preview-note">Prepared fresh for you. Availability and final price should be confirmed with the café.</p>
          <button className="button button-dark" disabled={sold} onClick={() => { add(item); setPreview(false) }}>{sold ? 'Sold out' : <>Add to order <Plus size={16}/></>}</button>
        </div>
      </section>
    </div>}
  </>
}
