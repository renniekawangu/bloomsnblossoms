# Blooms n Blossoms Café Website

A responsive React + Vite starter website for Blooms n Blossoms Café in Ndola, Zambia.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Before publishing

1. Open `src/data.js`.
2. Replace `WHATSAPP_NUMBER` with the café's WhatsApp number in international format, without `+`, spaces or punctuation. For Zambia, use `260` followed by the number.
3. Replace the sample menu items, descriptions and prices in `menuItems`.
4. Update `CAFE_LOCATION` and `OPENING_HOURS`.
5. In `src/App.jsx`, replace the sample phone number, address, social links and sample café story.
6. Replace the image placeholders in `public/images/` with your own images. Keep the same filenames, or update the paths in `src/App.jsx` and `src/data.js`.

## Image files to replace

- `public/images/hero-placeholder.webp`
- `public/images/cafe-interior.webp`
- `public/images/about-placeholder.webp`
- `public/images/reservation-placeholder.webp`
- `public/images/products/coffee.svg`
- `public/images/products/iced-coffee.svg`
- `public/images/products/breakfast.svg`
- `public/images/products/pancakes.svg`
- `public/images/products/sandwich.svg`
- `public/images/products/salad.svg`
- `public/images/products/cake.svg`
- `public/images/products/juice.svg`
- `public/images/gallery/gallery-1.jpg` through `gallery-6.jpg`

If an image file is missing, a neutral botanical placeholder appears automatically.

## Included

- Home, Menu, About, Gallery, Reservations and Contact pages
- Responsive desktop and mobile navigation
- Menu category filters and search
- Promotion cards managed through an optional Google Sheets tab
- Extended product details for ingredients, serving, preparation, dietary and allergen notes
- Gallery sharing previews with matching WebP Open Graph images
- Page-specific metadata, structured data, sitemap and robots.txt
- Keyboard focus support and skip navigation
- Add-to-order cart with quantity controls
- WhatsApp order message generation
- WhatsApp reservation request generation
- Image placeholders designed for local replacement

## Important notes

- Menu products and prices are illustrative placeholders. Replace them with the café's actual information.
- WhatsApp ordering and reservations require the real WhatsApp number to be configured.
- Reservation requests are not automatically confirmed; the café confirms through WhatsApp.
- The contact address, phone, hours and social links are placeholders and should be updated before launch.
- Google Fonts are loaded online; add locally hosted fonts if you need fully offline font rendering.
# bloomsnblossoms
