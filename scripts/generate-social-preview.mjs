import sharp from 'sharp'

const width = 1200
const height = 630
const overlay = Buffer.from(`
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="shade" x1="0" x2="1">
        <stop offset="0" stop-color="#f8f5ef" stop-opacity="1"/>
        <stop offset="0.5" stop-color="#f8f5ef" stop-opacity="0.92"/>
        <stop offset="0.72" stop-color="#292923" stop-opacity="0.15"/>
        <stop offset="1" stop-color="#292923" stop-opacity="0.45"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#shade)"/>
    <text x="92" y="400" fill="#292923" font-family="Georgia, serif" font-size="53">Good food. Great coffee.</text>
    <text x="96" y="450" fill="#68785b" font-family="Arial, sans-serif" font-size="23" font-weight="700" letter-spacing="4">NDOLA, ZAMBIA</text>
  </svg>
`)

const logo = await sharp('public/logo.png')
  .resize({ width: 320, height: 250, fit: 'inside', withoutEnlargement: true })
  .png()
  .toBuffer()

await sharp('public/images/hero-placeholder.webp')
  .resize(width, height, { fit: 'cover', position: 'north' })
  .composite([
    { input: overlay },
    { input: logo, left: 92, top: 92 }
  ])
  .jpeg({ quality: 88, progressive: true })
  .toFile('public/images/social-preview.jpg')

console.log('generated public/images/social-preview.jpg')
