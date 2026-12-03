import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Flower2 } from 'lucide-react'
import Photo from '../components/Photo'
import SectionHeading from '../components/SectionHeading'
import ProductCard from '../components/ProductCard'
import Promotions from '../components/Promotions'
import { useContent } from '../content'

export default function Home({ add, cart = {}, changeQty }) {
  const { menuItems, location, hoursLines, hasHours, waLink } = useContent()
  const featured = menuItems.filter(item => !item.soldOut).slice(0, 3)
  return <>
    <section className="hero">
      <div className="hero-copy" id="hero-message"><span className="eyebrow">BLOOMS N BLOSSOMS CAFÉ</span><h1>Good food.<br/><em>Great coffee.</em><br/>Beautiful moments.</h1><p>Slow down, settle in and enjoy the little things. Your next favourite café moment starts here.</p><div className="hero-actions"><Link className="button button-dark" to="/menu">Explore our menu <ArrowRight size={17}/></Link><Link className="button button-outline" to="/reservations">Reserve a table</Link></div><div className="hero-note"></div></div>
      <div className="hero-visual">
        <Photo src="/images/hero-placeholder.webp" alt="Blooms n Blossoms café sign and storefront" label="Add your café hero photo" className="hero-photo" priority/>
      </div>
    </section>
    <section className="quick-info-strip" aria-label="Visit information">
      <div className="quick-open"><span className="open-dot"/><span><strong>Opening hours</strong><small>{hasHours ? hoursLines.join(' · ') : 'Check with us before visiting'}</small></span></div>
      <div className="quick-location"><strong>{location}</strong><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`} target="_blank" rel="noreferrer">Directions <ArrowUpRight size={14}/></a></div>
      <a className="quick-whatsapp" href={waLink('Hello Blooms n Blossoms!')} target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={14}/></a>
    </section>
    <section className="intro-section section-pad"><div className="intro-image"><Photo src="/images/cafe-interior.webp" alt="Café interior" label="Add an interior photo"/></div><div className="intro-copy"><span className="eyebrow">WELCOME TO OUR CORNER</span><h2>A little pause<br/>in your <em>everyday.</em></h2><p>Whether you're catching up with friends, taking a quiet moment for yourself or enjoying a bite between plans, there's a place for you at Blooms n Blossoms.</p><Link className="under-link" to="/about">Get to know us <ArrowUpRight size={16}/></Link><div className="handwritten">Come as you are. Stay a little.</div></div></section>
    <Promotions/>
    {featured.length > 0 && <section className="featured-section section-pad"><div className="section-row"><SectionHeading eyebrow="A FEW FAVOURITES" title="Made to make you smile." text="A taste of what's waiting for you. Explore the full menu for more."/><Link className="under-link desktop-only" to="/menu">View full menu <ArrowUpRight size={16}/></Link></div><div className="product-grid">{featured.map(item => <ProductCard key={item.id} item={item} add={add} qty={cart[item.id]?.qty || 0} changeQty={changeQty}/>)}</div><Link className="button button-outline mobile-only" to="/menu">Explore the full menu <ArrowRight size={16}/></Link></section>}
    <section className="quote-band"><div className="quote-flower"><Flower2 size={36}/></div><p>“The best moments are often the simplest ones.”</p><span>MAKE YOURSELF AT HOME</span></section>
    <section className="visit-section section-pad"><div className="visit-copy"><span className="eyebrow">YOUR TABLE IS WAITING</span><h2>Let's make<br/>a moment of it.</h2><p>Good company, something delicious and a little time to yourself. We'd love to welcome you.</p><Link className="button button-dark" to="/reservations">Book your table <ArrowRight size={17}/></Link></div><div className="visit-photo"><Photo src="/images/reservation-placeholder.webp" alt="A welcoming café table" label="Add a café table photo"/></div></section>
  </>
}
