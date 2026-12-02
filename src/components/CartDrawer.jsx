import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react'
import { WHATSAPP_NUMBER } from '../data'

const money = n => `K${Number(n).toFixed(2)}`
const waLink = message => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

export default function CartDrawer({ cart, setCart, close }) {
  const items = Object.values(cart)
  const total = items.reduce((s,x)=>s+x.price*x.qty,0)
  const change = (id, delta) => setCart(old => {
    const next={...old}
    if (!next[id]) return old
    next[id]={...next[id],qty:next[id].qty+delta}
    if(next[id].qty<=0) delete next[id]
    return next
  })
  const order = () => {
    const lines=items.map(x=>`${x.qty} x ${x.name} - ${money(x.qty*x.price)}`).join('\n')
    window.open(waLink(`Hello Blooms n Blossoms! I'd like to place an order:\n\n${lines}\n\nTotal: ${money(total)}\n\nPlease let me know the next steps.`),'_blank','noopener,noreferrer')
  }

  return <div className="drawer-backdrop" onClick={close}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}>
    <div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your order</h2></div><button className="icon-button" onClick={close}><X/></button></div>
    {items.length ? <><div className="cart-items">{items.map(x=><div className="cart-item" key={x.id}><div><h3>{x.name}</h3><span>{money(x.price)} each</span></div><div className="quantity"><button onClick={()=>change(x.id,-1)}><Minus size={14}/></button><b>{x.qty}</b><button onClick={()=>change(x.id,1)}><Plus size={14}/></button></div></div>)}</div><div className="cart-total"><span>Estimated total</span><strong>{money(total)}</strong></div><p className="form-hint">Prices are sample placeholders. The café will confirm availability and final total.</p><button className="button button-dark full-button" onClick={order}>Continue on WhatsApp <ArrowRight size={16}/></button></> : <div className="empty-cart"><ShoppingBag size={35}/><h3>Your order is empty</h3><p>Add something lovely from the menu.</p><button className="button button-dark" onClick={close}>Explore menu</button></div>}
  </aside></div>
}
