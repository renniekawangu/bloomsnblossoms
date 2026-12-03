# Latest mobile UX updates

This revision applies the latest review to the Blooms n Blossoms Café site.

## Included
- Floating WhatsApp action is icon-only and is hidden on Reservations and Contact.
- Home hero image is placed before the headline on phones, spans the available width, and favours the café sign in its crop.
- A visit-information strip displays configured opening hours and location, with directions and WhatsApp links.
- Menu product actions use a prominent Add button and a quantity stepper after an item is added.
- Cart icon exposes item count and total; a mobile View order bar appears on the Menu page when the cart has items.
- Menu introduction is shorter on phones; category filters and search remain sticky while scrolling.
- Default sample menu items no longer use generic stock images. The compact list layout is used until real product photos are supplied. Google Sheets image paths continue to work.
- Reservation dates show a readable weekday/date below the date picker, past dates are blocked, and time bounds are applied when opening-hours text contains a clear 24-hour time range.
- Reservation feedback explains that the customer must still send the WhatsApp message and wait for café confirmation.
- Contact includes an embedded Google Maps search for the configured location, directions, and tap-to-call when a phone number is configured.
- Gallery uses a uniform two-column mobile grid.
- Small helper text and labels have improved contrast and sizing; interactive controls retain visible keyboard focus.

## Owner configuration
For accurate directions and reservation time limits, update the Settings sheet with the café's exact street address, phone number, and opening hours. Time restrictions are derived only when the opening-hours text contains a clear range such as `08:00 - 17:00`. If hours vary by day, the reservation form should be upgraded to a structured day-by-day schedule before enforcing different daily limits.

Add real product photographs through the Menu sheet's `image` column (for example `latte.webp`, or a full image URL). Until then, the default sample menu deliberately uses a compact text-first layout.

## Validation
Plain JavaScript files passed `node --check`. A full Vite production build could not be completed in this environment because dependency installation did not finish; run `npm install` and `npm run build` locally before deployment.
