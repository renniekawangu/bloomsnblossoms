// Usage: npm run optimize            converts JPG/PNG in public/images to WebP (max 1600px) and removes the originals
//        npm run optimize -- --keep  converts but keeps the originals
// Then point your code at the .webp files. logo.png (outside public/images) is not touched.
import { readdir, unlink } from 'node:fs/promises'
import { join, extname } from 'node:path'
import sharp from 'sharp'

const root = 'public/images'
const keep = process.argv.includes('--keep')

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) { await walk(path); continue }
    const ext = extname(entry.name).toLowerCase()
    if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue
    const out = path.slice(0, -ext.length) + '.webp'
    await sharp(path).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out)
    if (!keep) await unlink(path)
    console.log('converted', path, '->', out)
  }
}

await walk(root)
