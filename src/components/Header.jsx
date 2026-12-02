import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu as MenuIcon, X, ShoppingBag } from 'lucide-react'

export default function Header({ cartCount, openCart }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  const links = [['Home','/'],['Menu','/menu'],['Our story','/about'],['Gallery','/gallery'],['Contact','/contact']]

  return <header className="site-header">
    <div className="nav-shell">
      <Link to="/" className="brand" aria-label="Blooms n Blossoms home">
        <img className="brand-logo" src="/logo.png" alt="Blooms n Blossoms logo" />
        <span><strong className="header-cursive-name">Blooms &amp; Blossoms</strong><small>CAFÉ</small></span>
      </Link>
      <nav className={`desktop-nav ${open ? 'mobile-open' : ''}`}>
        {links.map(([label,path]) => <NavLink key={path} to={path} end={path === '/'}>{label}</NavLink>)}
        <Link className="nav-reserve" to="/reservations">Reserve a table <ArrowUpRight size={15}/></Link>
      </nav>
      <div className="nav-actions">
        <button type="button" className="cart-link" onClick={openCart} aria-label={`Open cart, ${cartCount} items`}>
          <ShoppingBag size={19}/>
          {cartCount > 0 && <span>{cartCount}</span>}
        </button>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X/> : <MenuIcon/>}</button>
      </div>
    </div>
  </header>
}
