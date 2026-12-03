import { lazy, Suspense, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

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

export default function App() {
  const { waLink } = useContent()
  const [cart,setCart] = useState({})
  const [drawer,setDrawer] = useState(false)
  const count = Object.values(cart).reduce((sum,item) => sum + item.qty, 0)
  const add = item => {
    if (item.soldOut) return
    setCart(old => ({...old, [item.id]: {...item, qty: (old[item.id]?.qty || 0) + 1}}))
    setDrawer(true)
  }

  return <>
    <Header cartCount={count} openCart={() => setDrawer(true)}/>
    <main>
      <Suspense fallback={<div className="page-loading" aria-busy="true"/>}>
      <Routes>
        <Route path="/" element={<Home add={add}/>}/>
        <Route path="/menu" element={<Menu add={add}/>}/>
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
    <a className="floating-whatsapp" href={waLink('Hello Blooms n Blossoms!')} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">WhatsApp <ArrowUpRight size={16}/></a>
  </>
}