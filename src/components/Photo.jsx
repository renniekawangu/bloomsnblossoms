import { Flower2 } from 'lucide-react'

function Placeholder({ label = 'Your photo here', className = '' }) {
  return <div className={`image-placeholder ${className}`}><Flower2 size={24}/><span>{label}</span></div>
}

// Images lazy-load by default. Pass `priority` for the main photo at the top of a page.
export default function Photo({ src, alt, label, className = '', priority = false }) {
  const handleError = event => {
    event.currentTarget.style.display = 'none'
    event.currentTarget.nextSibling?.classList.add('is-visible')
  }

  return <div className={`photo-wrap ${className}`}>
    {src && <img className="photo-image" src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : {})} onError={handleError}/>}
    <Placeholder label={label} className={src ? '' : 'is-visible'}/>
  </div>
}
