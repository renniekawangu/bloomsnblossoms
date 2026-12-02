import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Flower2, Sparkles } from 'lucide-react'
import Photo from '../components/Photo'
import SectionHeading from '../components/SectionHeading'
import ProductCard from '../components/ProductCard'
import { menuItems } from '../data'

export default function Home({ add }) {
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> YOUR LITTLE HAPPY PLACE IN NDOLA</span><h1>Good food.<br/><em>Great coffee.</em><br/>Beautiful moments.</h1><p>Slow down, settle in and enjoy the little things. Your next favourite café moment starts here.</p><div className="hero-actions"><Link className="button button-dark" to="/menu">Explore our menu <ArrowRight size={17}/></Link><Link className="button button-outline" to="/reservations">Reserve a table</Link></div><div className="hero-note"><span className="note-icon"><Flower2 size={18}/></span><span>Thoughtfully made, warmly served.</span></div></div>
      <div className="hero-visual"><Photo src="/images/hero-placeholder.jpg" alt="Blooms n Blossoms café hero" label="Add your café hero photo" className="hero-photo"/><div className="hero-sticker"><span>GOOD<br/>THINGS</span><Flower2 size={23}/><small>GROW HERE</small></div><div className="hero-caption">A place to pause & enjoy <span>✳</span></div></div>
    </section>
    <section className="intro-section section-pad"><div className="intro-image"><Photo src="/images/cafe-interior.jpg" alt="Café interior" label="Add an interior photo"/></div><div className="intro-copy"><span className="eyebrow">WELCOME TO OUR CORNER</span><h2>A little pause<br/>in your <em>everyday.</em></h2><p>Whether you're catching up with friends, taking a quiet moment for yourself or enjoying a bite between plans, there's a place for you at Blooms n Blossoms.</p><Link className="under-link" to="/about">Get to know us <ArrowUpRight size={16}/></Link><div className="handwritten">Come as you are. Stay a little.</div></div></section>
    <section className="featured-section section-pad"><div className="section-row"><SectionHeading eyebrow="A FEW FAVOURITES" title="Made to make you smile." text="A taste of what's waiting for you. Explore the full menu for more."/><Link className="under-link desktop-only" to="/menu">View full menu <ArrowUpRight size={16}/></Link></div><div className="product-grid">{menuItems.slice(0,3).map(item => <ProductCard key={item.id} item={item} add={add}/>)}</div><Link className="button button-outline mobile-only" to="/menu">Explore the full menu <ArrowRight size={16}/></Link></section>
    <section className="quote-band"><div className="quote-flower"><Flower2 size={36}/></div><p>“The best moments are often the simplest ones.”</p><span>MAKE YOURSELF AT HOME</span></section>
    <section className="visit-section section-pad"><div className="visit-copy"><span className="eyebrow">YOUR TABLE IS WAITING</span><h2>Let's make<br/>a moment of it.</h2><p>Good company, something delicious and a little time to yourself. We'd love to welcome you.</p><Link className="button button-dark" to="/reservations">Book your table <ArrowRight size={17}/></Link></div><div className="visit-photo"><Photo src="/images/reservation-placeholder.jpg" alt="A welcoming café table" label="Add a café table photo"/></div></section>
  </>
}
