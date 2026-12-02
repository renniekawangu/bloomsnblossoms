import { Flower2 } from 'lucide-react'

function Placeholder({ label = 'Your photo here', className = '' }) {
  return <div className={`image-placeholder ${className}`}><Flower2 size={24}/><span>{label}</span></div>
}

export default function Photo({ src, alt, label, className = '' }) {
  const handleError = event => {
    event.currentTarget.style.display = 'none'
    event.currentTarget.nextSibling?.classList.add('is-visible')
  }

  return <div className={`photo-wrap ${className}`}>
    <img className="photo-image" src={src} alt={alt} onError={handleError}/>
    <Placeholder label={label}/>
  </div>
}
