import { ArrowUpRight, MapPin, Clock3, Phone } from 'lucide-react'
import PageHero from '../components/PageHero'
import { useContent } from '../content'

export default function Contact() {
  const { waLink, location, hasLocation, hoursLines, hasHours, phone, liveSettings } = useContent()
  return <>
    <PageHero title={<>We'd love to<br/><em>see you soon.</em></>} text="Drop by, get in touch or send us a message. We're looking forward to welcoming you."/>
    <section className="contact-layout section-pad"><div className="contact-details"><div><span className="eyebrow">FIND US</span><h2>Come on in.</h2><p><MapPin/> {location}</p>{!hasLocation && <p className="sample-note">Add the café's street address and map location here.</p>}</div><div><span className="eyebrow">WHEN TO VISIT</span><h3>Opening hours</h3><p><Clock3/> {hoursLines.map((line, i) => <span key={i}>{i > 0 && <br/>}{line}</span>)}</p>{!hasHours && <p className="sample-note">Replace with confirmed daily opening hours.</p>}</div><div><span className="eyebrow">GET IN TOUCH</span><h3>Let's chat.</h3>{phone ? <p><Phone/> <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></p> : !liveSettings && <p><Phone/> Add café phone number</p>}<a className="under-link" href={waLink('Hello Blooms n Blossoms!')}>Message us on WhatsApp <ArrowUpRight size={16}/></a></div></div><div className="map-placeholder"><MapPin size={34}/><h3>Find us in Ndola</h3><p>Add an embedded Google Map or map link once the exact address is confirmed.</p><a href="https://www.google.com/maps/search/?api=1&query=Ndola%2C+Zambia" target="_blank" rel="noreferrer" className="under-link">Explore Ndola on Google Maps <ArrowUpRight size={16}/></a></div></section>
  </>
}
