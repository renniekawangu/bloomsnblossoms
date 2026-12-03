export default async function handler(_request, response) {
  response.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300')
  response.setHeader('Content-Type', 'application/json')

  const cloud = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME
  if (!cloud) return response.status(200).json({ resources: [] })

  try {
    let listResponse
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (apiKey && apiSecret) {
      listResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/resources/image/tags/memory_approved?context=true&max_results=100&direction=desc`,
        { headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}` } }
      )
    } else {
      listResponse = await fetch(`https://res.cloudinary.com/${cloud}/image/list/memory_approved.json`)
    }

    if (!listResponse.ok) return response.status(200).json({ resources: [] })
    const data = await listResponse.json()
    return response.status(200).json({ resources: data.resources || [] })
  } catch {
    return response.status(200).json({ resources: [] })
  }
}
