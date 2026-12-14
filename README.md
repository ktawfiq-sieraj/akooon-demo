# Akooon demo (standalone copy)

Static site served from `docs/` (GitHub Pages). Run locally with `npm start`, then open http://localhost:4600.

- `docs/`: the built frontend (compiled bundle only, the React source is not included).
- `docs/data/`: seed data, one JSON file per entity.
- `docs/store.js`: replaces the data API. Edits are kept in each visitor's browser
  (localStorage); clear the site data to reset.

Fonts load from Google Fonts. There is no login, and everything here is public once published.
