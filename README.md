# Akooon demo (standalone copy)

```
npm start
```

Then open http://localhost:4600. Needs Node 20.11+, no dependencies.

- `public/`: the built frontend (compiled bundle only, the React source is not included).
- `server.mjs`: small replacement for the data API the demo used.
- `data/`: one JSON file per entity. Edits made in the app are saved here.

Fonts load from Google Fonts. The server has no authentication, so it listens on
127.0.0.1 only; set `HOST` to expose it on a network at your own risk.
