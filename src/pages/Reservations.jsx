import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'
import { useContent } from '../content'

export default function Reservations() {
  const { waLink, hoursLines } = useContent()
  const [form, setForm] = useState({name:'', phone:'', date:'', time:'', guests:'2', notes:''})
  const [sent, setSent] = useState(false)
  const timeMatches = hoursLines.join(' ').match(/(?:[01]\d|2[0-3]):[0-5]\d/g) || []
  const timeBounds = timeMatches.length >= 2 ? { min: timeMatches[0], max: timeMatches[1] } : {} 
  const formattedDate = form.date ? new Intl.DateTimeFormat('en-ZM', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${form.date}T12:00:00`)) : ''
  const update = e => setForm({...form,[e.target.name]:e.target.value})
  const submit = e => {
    e.preventDefault()
    const message = `Hello Blooms n Blossoms! I'd like to request a table reservation.\nName: ${form.name}\nPhone: ${form.phone}\nDate: ${formattedDate || form.date}\nTime: ${form.time}\nGuests: ${form.guests}\nSpecial requests: ${form.notes || 'None'}\n\nPlease confirm availability.`
    window.open(waLink(message), '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  return <>
    <PageHero eyebrow="SAVE YOURSELF A SEAT" title={<>Let's make it<br/><em>a date.</em></>} text="Planning a catch-up or a little celebration? Send us a reservation request."/>
    <section className="reservation-layout section-pad">
      <div className="reservation-aside"><Photo src="/images/reservation-placeholder.webp" alt="Reserved café table" label="Add a table setting photo"/><div className="reservation-aside-copy"><h3>We'll get the table ready.</h3><p>Fill in the details and we'll open WhatsApp with your request. Your booking is confirmed once the café replies.</p></div></div>
      <form className="reservation-form" onSubmit={submit}>
        <span className="eyebrow">RESERVATION REQUEST</span><h2>Tell us a little more.</h2>
        <div className="form-grid">
          <label>Your name<input required name="name" value={form.name} onChange={update} placeholder="Full name"/></label>
          <label>Phone number<input required type="tel" name="phone" value={form.phone} onChange={update} placeholder="+260..."/></label>
          <label>Date<input required type="date" min={new Date().toISOString().split('T')[0]} name="date" value={form.date} onChange={update}/>{formattedDate && <small className="date-readable">{formattedDate}</small>}</label>
          <label>Preferred time<input required type="time" name="time" {...timeBounds} value={form.time} onChange={update}/>{timeBounds.min && <small className="date-readable">Available hours: {timeBounds.min}–{timeBounds.max}</small>}</label>
          <label>Number of guests<select name="guests" value={form.guests} onChange={update}>{[1,2,3,4,5,6,7,8,9,10].map(n=><option key={n} value={n}>{n} {n===1?'guest':'guests'}</option>)}</select></label>
          <label className="full-field">Special requests<textarea name="notes" value={form.notes} onChange={update} placeholder="Celebration, seating preference or anything we should know..." rows="4"/></label>
        </div>
        <button className="button button-dark submit-button" type="submit">Send reservation request <ArrowRight size={17}/></button>
        {sent && <p className="reservation-success" role="status"><Check size={18}/> Your request is ready in WhatsApp. Please tap Send there; the café will reply to confirm your table.</p>}
        <p className="form-hint">This is a request, not an instant booking confirmation.</p>
      </form>
    </section>
  </>
}
