# Croissant-Rouge Tunisien — Comité local de Zarzis

Test version of the committee website: public site in Arabic, French and English, plus the staff dashboard.

**Demo mode:** there is no database yet. Everything you add (applications, news, messages, form changes) is saved only in the browser you use. Each visitor starts from the same sample content. No real email is sent: confirmation emails go to the dashboard's test outbox.

## Pages
- `index.html` — home
- `about.html`, `programs.html`, `news.html`, `article.html?id=…`
- `volunteer.html` — volunteer application form
- `event.html?id=…` — forms and events created in the dashboard (training requests, requests, events)
- `admin/` — dashboard

## Dashboard demo accounts
No password is checked in demo mode. Click an account on the login page:
- **Super admin** — admin@example.com — everything
- **News editor** — news@example.com — news, forms & events
- **Volunteer manager** — volunteers@example.com — applications, volunteer form, messages, forms & events

To go back to the original sample data, log in as super admin and click "Reset demo data" in the yellow bar.

## Files
- `assets/js/data.js` — the data layer (browser storage for now; the only file to swap for a real database)
- `assets/js/site.js`, `assets/js/i18n.js` — public pages and their texts
- `assets/js/admin.js`, `admin-pages.js`, `admin-print.js` — dashboard and the A4 sheets (print or save as PDF from the browser)

## Arabic font trial (test only)
- `fonts.html` shows the 8 candidate Arabic fonts side by side.
- The "Aa الخط" button (bottom-left, Arabic pages) switches the font live on every page; the choice is saved in the browser.
- A link can carry a font: `index.html?font=cairo` (ids: plex, kufi, cairo, tajawal, almarai, alexandria, rubik, naskh).
- Once a font is chosen, it gets written into the CSS and `assets/js/fonts.js` is removed.
