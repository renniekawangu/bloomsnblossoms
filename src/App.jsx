import { lazy, Suspense, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { MessageCircle } from 'lucide-react'

import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import PageHero from './components/PageHero'

import Home from './pages/Home'
import { useContent } from './content'

// Other pages load only when visited, so the first page opens faster on slow connections.
const Menu = lazy(() => import('./pages/Menu'))
const About = lazy(() => import('./pages/About'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Reservations = lazy(() => import('./pages/Reservations'))
const Contact = lazy(() => import('./pages/Contact'))

function PageMetadata() {
  const location = useLocation()
  useEffect(() => {
    const pages = {
      '/': ['Blooms n Blossoms Café | Ndola', 'Good food, great coffee and beautiful moments at Blooms n Blossoms Café in Ndola, Zambia.'],
      '/menu': ['Menu | Blooms n Blossoms Café', 'Explore the food, coffee, drinks and treats available at Blooms n Blossoms Café in Ndola.'],
      '/about': ['About Us | Blooms n Blossoms Café', 'Get to know Blooms n Blossoms Café, a welcoming café in Ndola, Zambia.'],
      '/gallery': ['Gallery | Blooms n Blossoms Café', 'Explore café moments, food and memories shared at Blooms n Blossoms Café.'],
      '/reservations': ['Reservations | Blooms n Blossoms Café', 'Get in touch to request a table reservation at Blooms n Blossoms Café in Ndola.'],
      '/contact': ['Contact | Blooms n Blossoms Café', 'Find and contact Blooms n Blossoms Café in Ndola, Zambia.']
    }
    const [title, description] = pages[location.pathname] || ['Page not found | Blooms n Blossoms Café', 'Explore Blooms n Blossoms Café in Ndola, Zambia.']
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
    meta.content = description
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    canonical.href = `${window.location.origin}${location.pathname}`
    let og = document.querySelector('meta[property="og:title"]')
    if (!og) { og = document.createElement('meta'); og.setAttribute('property', 'og:title'); document.head.appendChild(og) }
    og.content = title
    let ogDescription = document.querySelector('meta[property="og:description"]')
    if (!ogDescription) { ogDescription = document.createElement('meta'); ogDescription.setAttribute('property', 'og:description'); document.head.appendChild(ogDescription) }
    ogDescription.content = description
  }, [location.pathname])
  return null
}

export default function App() {
  const { waLink } = useContent()
  const routeLocation = useLocation()
  const [cart,setCart] = useState({})
  const [drawer,setDrawer] = useState(false)
  const count = Object.values(cart).reduce((sum,item) => sum + item.qty, 0)
  const add = item => {
    if (item.soldOut) return
    setCart(old => ({...old, [item.id]: {...item, qty: (old[item.id]?.qty || 0) + 1}}))
  }
  const changeQty = (id, delta) => setCart(old => {
    const next = { ...old }
    if (!next[id]) return old
    next[id] = { ...next[id], qty: next[id].qty + delta }
    if (next[id].qty <= 0) delete next[id]
    return next
  })

  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <PageMetadata/>
    <Header cartCount={count} cartTotal={Object.values(cart).reduce((sum,item)=>sum+item.price*item.qty,0)} openCart={() => setDrawer(true)}/>
    <main id="main-content">
      <Suspense fallback={<div className="page-loading" aria-busy="true"/>}>
      <Routes>
        <Route path="/" element={<Home add={add} cart={cart} changeQty={changeQty}/>}/>
        <Route path="/menu" element={<Menu add={add} cart={cart} changeQty={changeQty}/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/gallery" element={<Gallery/>}/>
        <Route path="/reservations" element={<Reservations/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="*" element={<PageHero eyebrow="OOPS" title={<>This page has<br/><em>blossomed away.</em></>} text="The page you're looking for isn't here."/>}/>
      </Routes>
      </Suspense>
    </main>
    <Footer/>
    {drawer && <CartDrawer cart={cart} setCart={setCart} close={() => setDrawer(false)}/>}
    {count > 0 && routeLocation.pathname === '/menu' && <button className="mobile-order-bar" onClick={() => setDrawer(true)} aria-label={`View order, ${count} items`}>
      <span>View order · {count} {count === 1 ? 'item' : 'items'}</span>
      <strong>K{Object.values(cart).reduce((sum,item)=>sum+item.price*item.qty,0).toFixed(2)}</strong>
    </button>}
    {!['/reservations','/contact'].includes(routeLocation.pathname) && <a className="floating-whatsapp" href={waLink('Hello Blooms n Blossoms!')} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><MessageCircle size={22}/></a>}
  </>
}