# Churros Sétif

Demo website for [@churros_setif](https://www.instagram.com/churros_setif/), a churros shop in Sétif, Algeria.

**Live demo:** https://churros-setif.vercel.app

## What's in it

- Three languages: French (default), Arabic (right-to-left) and English
- Animated home page, menu with photo previews, box ordering through WhatsApp
- Table and event reservations
- A demo admin for products, prices, orders, reservations, hours and page content

This is **front-end only**. Orders, reservations and admin changes are saved in the browser that made them, so they don't reach other devices. The admin login is for show and protects nothing. Opening hours, capacity and delivery fees are examples.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The admin is at `/fr/admin` (user `admin`, password `churros`).

## Check it

| Command | What it does |
|---|---|
| `npm test` | Unit tests |
| `npx playwright test` | Browser tests (needs Google Chrome; builds the app first) |
| `npm run lint` | ESLint, colour token check and contrast check |
| `npm run typecheck` | TypeScript |

## Where things are

| Path | Contents |
|---|---|
| `src/brand/brand.config.ts` | Name, contacts, address, socials |
| `src/styles/tokens.css` | Colours, type and spacing |
| `src/data/seed.json` | Menu, prices and other starting data |
| `src/i18n/` | Site text in each language |
| `src/components/` | Page sections and UI |

## Link-preview images

The cards shown when a link is shared are in `public/og/`. To rebuild them, keep `npm run dev` running and run:

```bash
node scripts/og-cards.mjs
```

Set `NEXT_PUBLIC_SITE_URL` if the site moves to another domain.

## Documents

- [PLAN.md](PLAN.md): the original plan (some of it changed during the build)
- [tasks.md](tasks.md): progress and what's left
- [WALKTHROUGH.md](WALKTHROUGH.md): how to present the demo to the client (in French)

The photos and logo belong to Churros Sétif and are used with their permission. Don't reuse them elsewhere.
