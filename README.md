# Ember & Olive · Restaurant Website Demo

A modern, responsive showcase website for **Ember & Olive**, a *fictional* Mediterranean grill in Madrid.
Built as a portfolio piece to show what a small restaurant can get: a clean online presence with menu, hours, location and table booking.

🌐 **Live demo:** https://elalamiz605-tech.github.io/restaurant-website-demo/

![Screenshot of the Ember & Olive demo website](screenshot.png)

> ⚠️ Ember & Olive does not exist. The name, address and phone number are invented, and the booking form does not send any data.

## Features

- **Home:** hero section with animated SVG illustration and clear call-to-action
- **Menu:** tabbed categories (starters, mains, desserts, drinks) rendered from a simple data object, with dietary tags
- **Opening hours:** weekly table that highlights today and shows a live *Open now / Closed now* status in Madrid time (handles closing after midnight)
- **Location:** address, phone and an OpenStreetMap embed (no API key needed)
- **Booking:** "Book a table" button opens an accessible dialog with validation (required fields, valid email, no past dates, closed days refused) and a confirmation screen
- **Responsive:** mobile burger menu, layouts adapt from phone to desktop
- **Accessible:** semantic HTML, keyboard-friendly dialog, ARIA on tabs and menu button, reduced-motion support

## Tech stack

HTML5 · CSS3 (Grid, Flexbox, custom properties) · Vanilla JavaScript (Intl API, `<dialog>`) · GitHub Pages

No framework, no build step, no external images.

## Run locally

```bash
git clone https://github.com/elalamiz605-tech/restaurant-website-demo.git
cd restaurant-website-demo
python -m http.server 8000
# open http://localhost:8000
```

## Customising for a real restaurant

| What | Where |
| --- | --- |
| Dishes and prices | `MENU` object in `script.js` |
| Opening hours | `HOURS` array in `script.js` |
| Colours and fonts | CSS variables at the top of `style.css` |
| Address and map | `#location` section in `index.html` |
| Real bookings | Connect the form to an email service or a booking API |

---

Built by **[Ziad El Alami](https://elalamiz605-tech.github.io)**. Need a website for your business? [Get in touch](mailto:elalamiz605@gmail.com).
