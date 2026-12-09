# Web

React, TypeScript and Vite single-page app, styled with Tailwind. See the [root README](../README.md) for setup.

```sh
npm install
npm run dev     # http://localhost:5174
npm test
npm run lint
npm run build
```

## Layout

- `src/app/`: the end-user app (home, scan, my allergens, login and sign-up).
- `src/admin/`: the catalog admin UI at `/admin`, English only.
- `src/ui/`: shared components ([ADR 7](../docs/decisions/0007-design-system.md)).
- `src/locales/`: English and Spanish text. Every new string goes in both files ([ADR 13](../docs/decisions/0013-i18n.md)).

`VITE_API_URL` sets the API address and is baked in at build time.
