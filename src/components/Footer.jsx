import { Link } from 'react-router-dom'
import { MapPin, Clock3, Phone, Instagram, Facebook } from 'lucide-react'
import { useContent } from '../content'

export default function Footer() {
  const { location, hoursLines, phone, liveSettings } = useContent()
  return <footer className="footer">
    <div className="footer-top">
      <div className="footer-brand"><img className="brand-logo footer-logo" src="/logo.png" alt="Blooms n Blossoms logo" /><h2 className="footer-cursive-name">Blooms &amp; Blossoms</h2><p>A little taste of happiness.</p></div>
      <div><h4>Explore</h4><Link to="/menu">Our menu</Link><Link to="/about">Our story</Link><Link to="/gallery">Gallery</Link></div>
      <div><h4>Visit us</h4><p><MapPin size={15}/> {location}</p><p><Clock3 size={15}/> {hoursLines.map((line, i) => <span key={i}>{i > 0 && <br/>}{line}</span>)}</p>{phone ? <p><Phone size={15}/> <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></p> : !liveSettings && <p><Phone size={15}/> Add phone number</p>}</div>
      <div><h4>Stay connected</h4><p>Follow along for café moments, updates and specials.</p><div className="socials"><a href="#" aria-label="Instagram"><Instagram/></a><a href="#" aria-label="Facebook"><Facebook/></a></div></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Blooms n Blossoms Café</span><span>Made for good food & beautiful moments.</span></div>
  </footer>
}
