import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu as MenuIcon, X, ShoppingBag } from 'lucide-react'

export default function Header({ cartCount, cartTotal = 0, openCart }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  const links = [['Home','/'],['Menu','/menu'],['Our story','/about'],['Gallery','/gallery'],['Contact','/contact']]

  return <header className="site-header">
    <div className="nav-shell">
      <Link to="/" className="brand" aria-label="Blooms n Blossoms home">
        <img className="brand-logo" src="/logo.png" alt="Blooms n Blossoms logo" />
      </Link>
      <nav id="primary-navigation" aria-label="Main navigation" className={`desktop-nav ${open ? 'mobile-open' : ''}`}>
        {links.map(([label,path]) => <NavLink key={path} to={path} end={path === '/'}>{label}</NavLink>)}
        <Link className="nav-reserve" to="/reservations">Reserve a table <ArrowUpRight size={15}/></Link>
      </nav>
      <div className="nav-actions">
        <button type="button" className="cart-link" onClick={openCart} aria-label={`Open cart, ${cartCount} items, total K${Number(cartTotal).toFixed(2)}`}>
          <ShoppingBag size={19}/>
          {cartCount > 0 && <><span>{cartCount}</span><strong className="cart-total-label">K{Number(cartTotal).toFixed(0)}</strong></>}
        </button>
        <button type="button" className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X/> : <MenuIcon/>}</button>
      </div>
    </div>
  </header>
}
