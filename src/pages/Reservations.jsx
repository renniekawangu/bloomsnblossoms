import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'
import { WHATSAPP_NUMBER } from '../data'

export default function Reservations() {
  const [form, setForm] = useState({name:'', phone:'', date:'', time:'', guests:'2', notes:''})
  const [sent, setSent] = useState(false)
  const update = e => setForm({...form,[e.target.name]:e.target.value})
  const submit = e => {
    e.preventDefault()
    const message = `Hello Blooms n Blossoms! I'd like to request a table reservation.\nName: ${form.name}\nPhone: ${form.phone}\nDate: ${form.date}\nTime: ${form.time}\nGuests: ${form.guests}\nSpecial requests: ${form.notes || 'None'}\n\nPlease confirm availability.`
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  return <>
    <PageHero eyebrow="SAVE YOURSELF A SEAT" title={<>Let's make it<br/><em>a date.</em></>} text="Planning a catch-up or a little celebration? Send us a reservation request."/>
    <section className="reservation-layout section-pad">
      <div className="reservation-aside"><Photo src="/images/reservation-placeholder.jpg" alt="Reserved café table" label="Add a table setting photo"/><div className="reservation-aside-copy"><h3>We'll get the table ready.</h3><p>Fill in the details and we'll open WhatsApp with your request. Your booking is confirmed once the café replies.</p></div></div>
      <form className="reservation-form" onSubmit={submit}>
        <span className="eyebrow">RESERVATION REQUEST</span><h2>Tell us a little more.</h2>
        <div className="form-grid">
          <label>Your name<input required name="name" value={form.name} onChange={update} placeholder="Full name"/></label>
          <label>Phone number<input required type="tel" name="phone" value={form.phone} onChange={update} placeholder="+260..."/></label>
          <label>Date<input required type="date" min={new Date().toISOString().split('T')[0]} name="date" value={form.date} onChange={update}/></label>
          <label>Preferred time<input required type="time" name="time" value={form.time} onChange={update}/></label>
          <label>Number of guests<select name="guests" value={form.guests} onChange={update}>{[1,2,3,4,5,6,7,8,9,10].map(n=><option key={n} value={n}>{n} {n===1?'guest':'guests'}</option>)}</select></label>
          <label className="full-field">Special requests<textarea name="notes" value={form.notes} onChange={update} placeholder="Celebration, seating preference or anything we should know..." rows="4"/></label>
        </div>
        <button className="button button-dark submit-button" type="submit">Send reservation request <ArrowRight size={17}/></button>
        {sent && <p className="form-hint"><Check size={15}/> WhatsApp should open with your request. Please send the message to complete it.</p>}
        <p className="form-hint">This is a request, not an instant booking confirmation.</p>
      </form>
    </section>
  </>
}
