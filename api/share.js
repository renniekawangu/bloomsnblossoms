export default async function handler(request, response) {
  const forwardedHost = request.headers['x-forwarded-host'] || request.headers.host
  const forwardedProtocol = request.headers['x-forwarded-proto'] || 'https'
  const origin = new URL(forwardedHost
    ? `${forwardedProtocol}://${forwardedHost}`
    : 'https://blooms-n-blossoms.vercel.app')
  const url = new URL(request.url, origin)
  const photo = url.searchParams.get('photo')
  const memoryId = url.searchParams.get('memory')

  const galleryUrl = new URL('/gallery', origin)
  let title = 'Blooms n Blossoms Café | Ndola'
  let description = 'A moment worth savouring at Blooms n Blossoms Café.'
  let imageUrl = new URL('/images/gallery/gallery-1.webp', origin).toString()

  const photos = {
    'gallery-1.webp': ['Café moments', 'A warm corner made for good conversation.'],
    'gallery-2.webp': ['Inside Blooms', 'A welcoming space for slow days and easy catch-ups.'],
    'gallery-3.webp': ['Coffee break', 'Thoughtfully prepared coffee, best enjoyed unhurried.'],
    'gallery-4.webp': ['Fresh favourites', 'Simple bites with a little everyday happiness.'],
    'gallery-5.webp': ['Around the café', 'Come in, settle down and make yourself at home.'],
    'gallery-6.webp': ['Good things shared', 'Lovely food and moments worth savouring together.']
  }

  if (photo && photos[photo]) {
    const [photoTitle, photoDescription] = photos[photo]
    title = photoTitle
    description = photoDescription
    imageUrl = new URL(`/images/gallery/${photo}`, origin).toString()
    galleryUrl.searchParams.set('photo', photo)
  }

  if (memoryId) {
    const cloud = process.env.VITE_CLOUDINARY_CLOUD_NAME
    galleryUrl.searchParams.set('memory', memoryId)

    if (cloud) {
      try {
        const listResponse = await fetch(`https://res.cloudinary.com/${cloud}/image/list/memory_approved.json`)
        if (listResponse.ok) {
          const list = await listResponse.json()
          const resource = (list.resources || []).find(item => item.public_id === memoryId)
          if (resource) {
            const context = resource.context?.custom || resource.context || {}
            const name = context.name || 'A Blooms guest'
            const message = context.message || 'A moment shared at Blooms n Blossoms.'
            title = `${name}'s Blooms memory`
            description = message
            imageUrl = `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_1200/v${resource.version}/${resource.public_id}.${resource.format}`
          }
        }
      } catch {}
    }
  }

  const escape = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

  const safeTitle = escape(title)
  const safeDescription = escape(description)
  const safeImage = escape(imageUrl)
  const safeGalleryUrl = escape(galleryUrl.toString())

  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600')
  response.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Blooms n Blossoms Café" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${safeTitle}" />
  <meta property="og:url" content="${safeGalleryUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDescription}" />
  <meta name="twitter:image" content="${safeImage}" />
  <meta http-equiv="refresh" content="0;url=${safeGalleryUrl}" />
</head>
<body>
  <a href="${safeGalleryUrl}">${safeTitle}</a>
  <script>window.location.replace(${JSON.stringify(galleryUrl.toString())})</script>
</body>
</html>`)
}
