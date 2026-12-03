# Editing the menu and opening hours (no code, no redeploy)

The menu, opening hours, address, phone and WhatsApp number come from a Google Sheet. If the sheet
can't be reached, the site falls back to the sample content in `src/data.js`.

## One-time setup
1. Create a Google Sheet with two tabs named **Menu** and **Settings**.
2. In each tab choose **File → Import → Upload**, pick the matching file from `sheet-template/`
   (`menu.csv`, `settings.csv`) and choose **Insert new sheet(s)** (or paste the contents in).
3. For each tab: **File → Share → Publish to web**, pick that tab, change "Web page" to
   **Comma-separated values (.csv)**, click **Publish**, and copy the link.
4. Put the two links in `.env` (see `.env.example`) and in Vercel under
   **Settings → Environment Variables**:
   - `VITE_MENU_CSV_URL` = the Menu tab link
   - `VITE_SETTINGS_CSV_URL` = the Settings tab link
5. Redeploy once. After that, just edit the sheet. Changes show up on the site within a few minutes.

Only publish tabs that are safe to be public. Don't put private information in these two tabs.

## Menu tab columns
| Column | What to enter |
|---|---|
| name | Item name (required) |
| category | Tabs on the menu page are created from these automatically |
| description | Short description |
| price | A number in kwacha, e.g. `55` (required) |
| image | A filename in `public/images/products/` (e.g. `coffee.webp`) or a full `https://` link, e.g. from Cloudinary. Blank shows a placeholder |
| tag | Optional badge, e.g. `Popular` |
| available | `yes`, or `no` to show "Sold out" and block ordering |

Row order is the order on the site. The first three available items appear on the home page.

## Settings tab
Two columns matter: `key` and `value` (the `notes` column is ignored).
- `opening_hours`: use `|` to start a new line, e.g. `Mon–Fri 07:00–18:00 | Sat 08:00–17:00 | Sun closed`
- `location`, `phone` (shown as a tap-to-call link)
- `whatsapp_number`: full number with country code, no `+` or spaces, e.g. `2609XXXXXXXX`

## Cloudinary gallery access
For uploaded memories to load reliably, add these server-only variables in Vercel → Settings → Environment Variables:
- `CLOUDINARY_CLOUD_NAME` = your Cloudinary cloud name
- `CLOUDINARY_API_KEY` = your Cloudinary API key
- `CLOUDINARY_API_SECRET` = your Cloudinary API secret

Do not add the API secret to a `VITE_` variable or commit it to the repository. The site uses `/api/memories` and Cloudinary's authenticated Admin API instead of the restricted public `/image/list/` endpoint. Redeploy after adding or changing these variables.

## Protecting the gallery uploads (Cloudinary)
The site limits each device to 3 shared photos a day and ignores bots that fill a hidden field. These are
only speed bumps, so also set these in Cloudinary:
- On your **unsigned upload preset**: allow only jpg, png and webp, force the folder
  (e.g. `blooms/memories`) and keep the incoming size limit.
- Look under **Add-ons** in the dashboard for an image moderation add-on and check its free allowance.
- Turn on any usage or quota email alerts your account offers.
- Visitors can tap **Report this photo** in the gallery. It opens a WhatsApp message with the photo's
  reference ID. Search that ID in the Media Library and delete the photo.

## Optimising new photos
Drop new JPG/PNG photos in `public/images/` and run `npm run optimize`. It converts them to smaller WebP
files (max 1600px) and removes the originals (`npm run optimize -- --keep` keeps them). Then use the
`.webp` file names in the sheet and code.
