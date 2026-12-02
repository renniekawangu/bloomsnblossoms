import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import PageHero from './components/PageHero'

import Home from './pages/Home'
import Menu from './pages/Menu'
import About from './pages/About'
import Gallery from './pages/Gallery'
import Reservations from './pages/Reservations'
import Contact from './pages/Contact'
import { WHATSAPP_NUMBER } from './data'

const waLink = message => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

export default function App() {
  const [cart,setCart] = useState({})
  const [drawer,setDrawer] = useState(false)
  const count = Object.values(cart).reduce((sum,item) => sum + item.qty, 0)
  const add = item => {
    setCart(old => ({...old, [item.id]: {...item, qty: (old[item.id]?.qty || 0) + 1}}))
    setDrawer(true)
  }

  return <>
    <Header cartCount={count} openCart={() => setDrawer(true)}/>
    <main>
      <Routes>
        <Route path="/" element={<Home add={add}/>}/>
        <Route path="/menu" element={<Menu add={add}/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/gallery" element={<Gallery/>}/>
        <Route path="/reservations" element={<Reservations/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="*" element={<PageHero eyebrow="OOPS" title={<>This page has<br/><em>blossomed away.</em></>} text="The page you're looking for isn't here."/>}/>
      </Routes>
    </main>
    <Footer/>
    {drawer && <CartDrawer cart={cart} setCart={setCart} close={() => setDrawer(false)}/>} 
    <a className="floating-whatsapp" href={waLink('Hello Blooms n Blossoms!')} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">WhatsApp <ArrowUpRight size={16}/></a>
  </>
}