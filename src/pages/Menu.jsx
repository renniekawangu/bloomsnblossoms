import { useMemo, useState } from 'react'
import PageHero from '../components/PageHero'
import ProductCard from '../components/ProductCard'
import { useContent } from '../content'

export default function Menu({ add, cart = {}, changeQty }) {
  const { menuItems, categories, loading, live } = useContent()
  const [active, setActive] = useState('All')
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => menuItems.filter(x =>
    (active === 'All' || x.category === active) &&
    `${x.name} ${x.description}`.toLowerCase().includes(search.toLowerCase())
  ), [menuItems, active, search])

  return <>
    <div className="menu-page-heading"><PageHero title={<>A menu full of<br/><em>little delights.</em></>} text="Take a look around and find something lovely to enjoy."/></div>
    <section className="menu-page section-pad">
      <div className="menu-tools">
        <div className="category-tabs">{categories.map(c => <button key={c} className={active === c ? 'active' : ''} aria-pressed={active === c} onClick={() => setActive(c)}>{c}</button>)}</div>
        <input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Find something..." aria-label="Search menu"/>
      </div>
      {loading ? <div className="empty-state" aria-busy="true">Loading our menu…</div> : filtered.length ? <div className="product-grid menu-grid">{filtered.map(item => <ProductCard key={item.id} item={item} add={add} qty={cart[item.id]?.qty || 0} changeQty={changeQty}/>)}</div> : <div className="empty-state">No menu items found. Try another search or category.</div>}
      <p className="menu-disclaimer">{live ? 'Please confirm availability with the café.' : 'Menu items and prices shown are sample placeholders. Please confirm with the café.'}</p>
    </section>
  </>
}
