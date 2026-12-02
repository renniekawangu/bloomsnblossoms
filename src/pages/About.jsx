import { Link } from 'react-router-dom'
import { ArrowRight, Flower2, Coffee, Heart } from 'lucide-react'
import PageHero from '../components/PageHero'
import Photo from '../components/Photo'

export default function About() {
  return <>
    <PageHero eyebrow="A WARM HELLO" title={<>A café with room<br/>for <em>everyday magic.</em></>} text="A welcoming space for good food, good company and the moments in between."/>
    <section className="about-layout section-pad">
      <div><Photo src="/images/about-placeholder.jpg" alt="Blooms n Blossoms café" label="Add an about photo"/></div>
      <div className="about-copy"><span className="eyebrow">OUR STORY</span><h2>Rooted in good things.</h2><p>Blooms n Blossoms is a place to gather, recharge and enjoy the simple pleasure of a lovely café experience.</p><p>From your first coffee of the day to a long catch-up over something sweet, we want every visit to feel easy, warm and memorable.</p><p className="sample-note">Replace this sample story with the café's real background and values.</p><Link className="button button-dark" to="/menu">See what's on the menu <ArrowRight size={16}/></Link></div>
    </section>
    <section className="values-strip"><div><Flower2/><h3>Warm welcomes</h3><p>A friendly space for everyone.</p></div><div><Coffee/><h3>Lovely little treats</h3><p>Something to brighten your day.</p></div><div><Heart/><h3>Made with care</h3><p>Thoughtfulness in every detail.</p></div></section>
  </>
}
