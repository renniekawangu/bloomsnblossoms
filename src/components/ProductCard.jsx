import { Plus } from 'lucide-react'
import Photo from './Photo'

const money = n => `K${Number(n).toFixed(2)}`

export default function ProductCard({ item, add }) {
  return <article className="product-card">
    <div className="product-photo"><Photo src={item.image} alt={item.name} label="Product photo"/></div>
    <div className="product-info">
      {item.tag && <span className="product-tag">{item.tag}</span>}
      <div className="product-title-row"><h3>{item.name}</h3><strong>{money(item.price)}</strong></div>
      <p>{item.description}</p>
      <button className="text-button" onClick={() => add(item)}>Add to order <Plus size={15}/></button>
    </div>
  </article>
}
