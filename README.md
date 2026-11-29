# Don Jose's Mexican Grill: website + owner dashboard prototype

A working prototype by Studio 1801 for Don Jose's Mexican Grill (2006 S Parsons Ave, Seffner, FL).

## What's in it
- **Customer site:** hero video, specials, the full Breakfast / Lunch / Dinner menu with pickup ordering, party booking, catering, hours and location.
- **Owner dashboard** (open `index.html#owner`, or use "Owner login" in the footer):
  - Party calendar (month / week / list, confirm or decline, optional Google Calendar sync when opened on claude.ai)
  - Specials editor, online orders board, menu editor and website editor, each with a live side-by-side preview
  - Catering, reservations, hours, customers, reviews, rewards, gift cards, marketing, reports, payments, staff, hiring, integrations and settings screens (not wired up yet)
- **Side-by-side demo:** `index.html#demo` shows a customer phone next to the owner panel.

## Run it
It's a single static page. Open `index.html` through any static server, for example:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Notes
- Data (orders, bookings, menu edits) is saved in the browser's localStorage only. There is no backend yet.
- Google Calendar sync uses the claude.ai connector runtime and is inactive when hosted anywhere else.
- Specials, party package prices, sample bookings and sample orders are placeholder data. Menu items and prices come from the restaurant's current site.
