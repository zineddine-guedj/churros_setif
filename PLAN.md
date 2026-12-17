# PLAN — Churros Sétif website (design-first, front-end only)

## 1. Context

**Client:** `churros_setif`, a churros business in Sétif (Algeria) selling *"Churros croustillants, glace fondante & chocolat à volonté"*.
**Goal of phase 1:** a complete, clickable **front-end design/demo** that the client can see *for free* before deciding to buy. It has to look premium and original, and it must be unmistakably **their** brand (exact colors, logo, tone).
**Out of scope for phase 1:** real backend, payments, real auth. Everything runs on mock data (localStorage) behind an interface that can be swapped for an API later.

**Business model (confirmed):** take-away boxes · delivery · events/groups. Plus table reservation (requested).
**Languages (confirmed):** French (default) + Arabic (RTL) + English.
**Design direction (confirmed):** a mix of the two inspirations.

### What we take from each reference (and what we do NOT copy)
| From Crumb Post | From Full Bowl | Our original twist |
|---|---|---|
| Chunky wide display type, sticker/starburst badge ("6 for $42"), black marquee ticker, pill buttons, "Build a box 0/6" counter | Full-bleed food-photo hero, huge soft headline over the image, floating round badge ("5 days of lunch"), calm premium scroll, lime/pill CTA | The **star-nozzle churro cross-section** (the 8-point ridged star) becomes the brand's graphic motif: badge shape, loader, cursor, bullets, section dividers. A **chocolate-drip** SVG is the signature transition. The 3 promises, **Croustillant → Fondant → À volonté (∞)**, structure the whole landing page. |

We borrow *techniques and structure*, not layouts, images or wording.

---

## 2. Blocker + brand capture (Phase 0, do first)

**Status: NOT DONE. Handed off to a local session (desktop app) on the user's computer.**
Cloud sessions cannot reach the built-in browser (no computer linked, `list_computer_folders` returns nothing), so the brand has not been captured. No brand value (HEX, font, price, contact) exists yet; do not invent any.

### Local session brief (Phase 0 only; do not start Milestone 1)
1. In the desktop app's built-in browser (user already signed in to Instagram), open the `churros_setif` profile. If it is not reachable, ask the user for the exact handle/URL.
2. Capture into `assets/brand-raw/`: profile photo/logo, 6-9 representative posts, highlight covers, any packaging/menu photos, and `bio.txt` (phone/WhatsApp, address, opening hours, link, hashtags). Add `SOURCES.md` listing each file's origin URL.
3. Extract the exact identity: sample HEX values from the logo pixels (script, no approximations) for primary, secondary, accent, neutrals; identify logo/feed typefaces and propose Google/licensed equivalents for display, body and Arabic; describe photo style and tone of voice (French / Darija touches, tu or vous).
4. Write the results to `src/brand/brand.config.ts` and `src/styles/tokens.css` (create the folders; the only place brand values may live) and add a short `BRAND.md`: palette table, WCAG AA contrast check for each text/background pairing, logo clear-space/minimum-size rules, real menu items and prices if visible.
5. Replace this status block with "Phase 0 done" and list the items still needed from the client.
6. Commit on a new branch and report back.

**Done means:** assets in `assets/brand-raw/`, tokens and `BRAND.md` exist with verified HEX values, this section updated.

### Extraction checklist (detail)
- Logo: obtain the original file, vectorise to SVG only if no vector exists (never redraw or alter it). Define clear-space + minimum size + mono/reversed versions.
- Palette: sample exact HEX with an eyedropper from the logo (primary, secondary, accent, neutrals). No "close enough" colors. If a brand color fails WCAG AA as text, keep the brand color for surfaces/graphics and add a documented *ink-on-brand* pairing.
- Typefaces: identify the logo/feed fonts; choose licensed/Google equivalents for display + body + Arabic (e.g. a wide heavy grotesk for display, a clean humanist sans for body, Tajawal/Cairo/IBM Plex Arabic for AR) and record why.
- Photo style (lighting, backgrounds, props), tone of voice (tutoiement? Darija touches?), hashtags, handle, phone/WhatsApp, address, opening hours, real menu + prices, delivery area.
- **Until assets arrive**: build against clearly-labelled placeholder tokens so the real brand is a one-file swap (no hard-coded colors anywhere else; lint rule + grep check enforce it).

### Fallback if the built-in browser is unavailable
The user drops screenshots/files into `assets/brand-raw/` (logo, 6-9 posts, highlights, packaging/menu photo, bio text) or pastes them into chat.

### Still needed from the client (known so far)
Original/vector logo, real menu + prices, opening hours, address, WhatsApp number, delivery zones and fees, real photos/video. To be confirmed after capture.

---

## 3. Recommended stack

- **Next.js (App Router) + TypeScript + Tailwind CSS**: SEO-ready landing, easy to deploy to a shareable preview URL for the client, and a clean path to a real backend later.
- **Motion:** GSAP + ScrollTrigger (pinned scroll storytelling, text splits) · Lenis (smooth scroll) · Framer Motion (UI/page transitions, layout animations) · Lottie/SVG for the drip + star motif. All gated by `prefers-reduced-motion`.
- **i18n:** `next-intl` with `fr` (default) / `ar` (`dir="rtl"`) / `en`; logical CSS properties (`ms-*`, `ps-*`, `start/end`) so RTL is not a patch.
- **State/data:** Zustand for box/cart; **repository layer** (`src/data/repo/*.ts`) over localStorage seeded from `src/data/seed.json`. The admin edits this and the public site reads from it, so a client demo shows the admin really driving the site.
- **Forms/validation:** React Hook Form + Zod. Phone validation for Algeria (`+213`, 05/06/07).
- **Quality tooling:** ESLint, Prettier, Playwright (screenshots + flows), axe-core (a11y), Lighthouse CI.
- Hosting for the demo: Vercel/Netlify preview (client link).

> If the user prefers zero-build simplicity, the fallback is plain Vite + React with the same folder layout; the plan below does not change.

---

## 4. Information architecture

```
/[locale]                      Landing
/[locale]/menu                 Menu (all categories)
/[locale]/boxes                Build-a-box + take-away / delivery order
/[locale]/reservation          Table / event reservation
/[locale]/events               (section within reservation page; anchor)
/[locale]/admin/login          Mock login
/[locale]/admin                Dashboard
/[locale]/admin/products       CRUD + images + tags + availability
/[locale]/admin/categories     Order / visibility
/[locale]/admin/prices         Bulk price editor (inline table)
/[locale]/admin/boxes          Box templates (size, composition, price)
/[locale]/admin/orders         Take-away/delivery orders + status
/[locale]/admin/reservations   List + calendar, confirm/decline
/[locale]/admin/delivery       Zones, fees, minimums
/[locale]/admin/hours          Opening hours, closures, capacity per slot
/[locale]/admin/content        Hero text, ticker messages, promo badge, banners
/[locale]/admin/media          Image library
/[locale]/admin/settings       Contact, socials, languages, WhatsApp number
```
Note: `boxes` and `delivery` pages are **added scope** implied by the confirmed business model (the user's page list was landing/menu/reservation/admin).

---

## 5. Page designs

### 5.1 Landing page (the "wow", premium animation)
Sections in order:
1. **Announcement bar**, e.g. "Livraison à Sétif · Boxes à emporter" (editable in admin).
2. **Nav**: logo center, links (Menu · Boxes · Réservation · Événements), language switcher (FR/AR/EN), **Box counter pill `0/6`** (Crumb Post idea → opens the box drawer).
3. **Hero (full-bleed, Full Bowl-style):** a hero video/photo of a churro dipped into molten chocolate; huge display headline over it with a **line-by-line mask reveal**; round rotating starburst badge ("À VOLONTÉ ∞"); CTAs "Commander une box" / "Réserver une table". Intro sequence: brand star loader → chocolate drip wipes down to reveal the hero. Subtle video parallax + cursor-follow glow.
4. **Marquee ticker** (black band): `CROUSTILLANT ★ FONDANT ★ À VOLONTÉ ★` (speed reacts to scroll velocity).
5. **Pinned scroll story "Croustillant → Fondant → À volonté":** three full-viewport chapters scrubbed by ScrollTrigger (churro crunch close-up → ice cream melting → endless refill), counters/numbers animating, background color morphs across brand colors.
6. **Signature products:** horizontal scroll rail of cards with 3D tilt + magnetic hover, quick "add to box".
7. **Build-a-box teaser:** interactive mini builder (fill 6 slots, live price), same component as `/boxes`.
8. **How it works (3 steps):** Choose → Order/Reserve → Enjoy, with drawn-in SVG connectors.
9. **Social proof:** Instagram-style photo grid (from `/media`) + testimonials marquee.
10. **Events/groups band:** birthdays, corporate; CTA to reservation.
11. **Find us + hours + delivery zone map**, WhatsApp floating button.
12. **Footer** with oversized wordmark and chocolate-drip top edge.

Motion language: ease `cubic-bezier(.22,1,.36,1)`, 600–900 ms reveals, stagger 60–80 ms, parallax ≤ 12%, custom churro/star cursor (desktop only), page transitions via drip wipe. **Performance guardrails:** LCP < 2.5 s on mid-range Android over 4G, hero video ≤ 1.5 MB (poster + WebM/MP4), animate only `transform`/`opacity`, lazy-load below the fold, reduced-motion fallback = static reveals.

### 5.2 Menu page (simple, readable for everyone)
- One long, calm page, **no animation tricks**; sticky horizontal category chips (Churros · Glaces · Sauces & chocolat · Boxes · Boissons · Extras) with scroll-spy.
- Large type (≥ 18 px body), high contrast (AA minimum, AAA for prices), 44 px tap targets, price always right-aligned/at the end of the line, short descriptions, clear tags (végétarien / contient noix / épicé) using icon **and** text.
- Grid ↔ list toggle and "Show photos" toggle (works on slow connections); text-size control (A / A+ / A++).
- Works fully in AR (RTL) and EN; numerals/currency formatted per locale (DA).
- Sold-out items stay visible but greyed with "Épuisé"; items driven by admin.
- Print-friendly stylesheet (clients love a printable menu).

### 5.3 Boxes page (take-away / delivery)
Build-a-box (e.g. 6 / 12 / 24 churros + sauces + ice-cream cups), live total, pickup vs **delivery (zone → fee)**, time slot, then **order summary → "Envoyer via WhatsApp"** (deep link `wa.me` with a formatted message) in phase 1; stored as an order in the admin demo. Cash on delivery only (assumption).

### 5.4 Reservation page
Stepper: **Date → Heure → Nombre de personnes → Coordonnées → Confirmation.**
Availability from admin hours/capacity; party ≥ N or "Événement" toggles the group/event variant (occasion, headcount, budget, notes). Confirmation screen with summary + add-to-calendar + WhatsApp confirm. Friendly validation, FR/AR/EN, accessible date picker.

### 5.5 Admin (usable by a non-technical owner)
- Left sidebar, simple tables with inline editing, big primary buttons, mobile-friendly (owner will use a phone).
- **Dashboard:** today's orders & reservations, quick toggles (shop open/closed, "sold out" items), top items.
- **Products:** name/description in 3 languages, category, price, photo, tags, availability, featured. **Prices:** bulk inline editor with undo. **Boxes:** compose templates and prices. **Orders/Reservations:** status workflow (new → confirmed → done/cancelled). **Delivery:** zones/fees/minimums. **Hours:** weekly schedule + exceptions + slot capacity. **Content:** hero text, ticker items, promo badge, banners. **Media**, **Settings**.
- Mock auth (fixed demo credentials, clearly labelled) + role placeholder; "Reset demo data" button.
- Every admin change is reflected immediately on the public pages (proves the concept to the client).

---

## 6. Data model (seed → later API)
`Category{id, name{fr,ar,en}, order, visible}` · `Product{id, categoryId, name{…}, desc{…}, price, image, tags[], available, featured}` · `BoxTemplate{id, name{…}, size, price, allowedCategories[], image}` · `Order{id, type(pickup|delivery), items[], zoneId?, fee, total, slot, customer, status}` · `Reservation{id, date, time, party, type(table|event), customer, notes, status}` · `DeliveryZone{id, name, fee, minOrder}` · `Hours{weekly[], exceptions[], slotCapacity}` · `SiteContent{hero, ticker[], promo, banners[]}` · `Settings{contact, socials, whatsapp, locales}`.

## 7. Proposed repo structure
```
PLAN.md
assets/brand-raw/          # client screenshots / logo originals (input)
public/brand/ public/media/
src/app/[locale]/(site)/{page,menu,boxes,reservation}/
src/app/[locale]/admin/...
src/brand/brand.config.ts  src/styles/tokens.css   # ONLY place brand values live
src/components/{ui,motion,landing,menu,boxes,reservation,admin}/
src/data/{seed.json,repo/}
src/i18n/{fr,ar,en}.json
tests/e2e/
```

## 8. Milestones
| # | Milestone | Output |
|---|---|---|
| 0 | Brand capture | tokens, logo, fonts, photo direction, real menu (or labelled placeholders) |
| 1 | Foundation | Next.js + Tailwind + i18n/RTL + tokens + UI kit + seed data |
| 2 | Landing | all sections + motion system + loader/drip transition |
| 3 | Menu + Boxes | readable menu, box builder, WhatsApp order |
| 4 | Reservation | stepper + availability + event variant |
| 5 | Admin | auth mock, all CRUD pages wired to the repo layer |
| 6 | Polish & QA | a11y, perf, RTL pass, responsive pass, demo deploy + client walkthrough notes |

## 9. Verification (end-to-end)
- `npm run dev`, then Playwright screenshots of every page at **360 / 768 / 1440 px** in **FR, AR (RTL), EN**; visual review for brand fidelity vs the extracted palette.
- Flow tests: add 6 items → box → WhatsApp link; reservation happy path + validation errors; admin edits a price/product → public menu updates; toggle item sold-out → greyed on menu; toggle language → RTL flips correctly.
- axe-core: 0 critical/serious violations; contrast check script on every brand pairing.
- Lighthouse: Performance ≥ 90 mobile on landing, Accessibility ≥ 95, SEO ≥ 95.
- `prefers-reduced-motion` run: no scroll-jacking, content fully readable.
- Grep check: no hex/rgb literals outside `tokens.css`/`brand.config.ts`.

## 10. Assumptions / open items to confirm
- Payment = cash on delivery/pickup in phase 1. Currency = DA.
- Real menu, prices, hours, delivery zones, address and WhatsApp number are needed from the client (placeholders until then).
- Photos/video: need real shots; until then use clearly-marked stock placeholders (never ship stock to the client as if it were theirs).
- Brand capture (Phase 0) blocks the "exact colors" requirement; see §2.
- Domain/hosting and a real backend (orders, reservations, auth) are phase 2, after the client approves the design.

## 11. First actions after approval
1. Copy this file to `/home/user/churros_setif/PLAN.md`, commit on `claude/hopeful-darwin-kl2wkz`, push.
2. Wait for/ingest brand assets (§2), then start Milestone 1.
