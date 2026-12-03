import { useState } from 'react'
import { X, Minus, Plus, ShoppingBag, Calculator } from 'lucide-react'
import { useContent } from '../content'

const money = n => `K${Number(n).toFixed(2)}`

export default function CartDrawer({ cart, setCart, close }) {
  const { live } = useContent()
  const [calculated, setCalculated] = useState(false)
  const items = Object.values(cart)
  const total = items.reduce((s,x)=>s+x.price*x.qty,0)
  const change = (id, delta) => setCart(old => {
    const next={...old}
    if (!next[id]) return old
    next[id]={...next[id],qty:next[id].qty+delta}
    if(next[id].qty<=0) delete next[id]
    return next
  })
  const calculateTotal = () => setCalculated(true)

  return <div className="drawer-backdrop" onClick={close}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}>
    <div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your order</h2></div><button className="icon-button" onClick={close}><X/></button></div>
    {items.length ? <>
      <div className="cart-items">{items.map(x=><div className="cart-item" key={x.id}><div><h3>{x.name}</h3><span>{money(x.price)} each</span></div><div className="quantity"><button onClick={()=>{change(x.id,-1); setCalculated(false)}}><Minus size={14}/></button><b>{x.qty}</b><button onClick={()=>{change(x.id,1); setCalculated(false)}}><Plus size={14}/></button></div></div>)}</div>
      <div className="cart-total"><span>{calculated ? 'Calculated total' : 'Estimated total'}</span><strong>{money(total)}</strong></div>
      <p className="form-hint">{live ? '' : 'Prices are sample placeholders. '}The café will confirm availability and final total.</p>
      {calculated && <p className="form-hint">Your selection totals {money(total)}.</p>}
      <button className="button button-dark full-button" onClick={calculateTotal}>Calculate total <Calculator size={16}/></button>
    </> : <div className="empty-cart"><ShoppingBag size={35}/><h3>Your order is empty</h3><p>Add something lovely from the menu.</p><button className="button button-dark" onClick={close}>Explore menu</button></div>}
  </aside></div>
}
