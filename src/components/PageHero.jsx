export default function PageHero({ eyebrow, title, text, children }) {
  return <section className="page-hero">
    <span className="eyebrow">{eyebrow}</span>
    <h1>{title}</h1>
    <p>{text}</p>
    {children}
  </section>
}
