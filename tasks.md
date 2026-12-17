# Tasks: Churros Sétif website (phase 1, front-end only)

Split from `~/Downloads/PLAN.md`. Do the milestones in order and tick tasks as they're done.

References: [brand notes](assets/brand-raw/instagram-notes.md) · [images](assets/images/README.md)

## Milestone 0: Brand capture

- [x] 0.1 Read the Instagram profile, posts, reels and highlights
- [x] 0.2 Capture menu and prices, address, phone, tone of voice, hashtags
- [x] 0.3 Collect usable photos into `assets/images/`
- [x] 0.4 Record approximate brand colors (orange `#F2A848`, brown `#7A3C26`)
- [x] 0.5 Choose fonts (display, body, Arabic) and record why
- [x] 0.6 Write `src/styles/tokens.css` with palette, type and spacing, colors marked as provisional
- [x] 0.7 Check contrast; define ink-on-brand pairings for colors that fail WCAG AA
- [x] 0.8 Write `src/brand/brand.config.ts` (name, handle, contact, address, slogan, logo paths)

**Done when:** all brand values live in those two files and can be swapped without touching components.

## Milestone 1: Foundation

- [x] 1.1 Scaffold Next.js (App Router) + TypeScript + Tailwind, following the folder structure in PLAN.md §7
- [x] 1.2 Set up ESLint, Prettier and a check that blocks hex/rgb literals outside the brand files
- [x] 1.3 Connect Tailwind to the brand tokens
- [x] 1.4 Set up `next-intl` with `fr` (default), `ar` (RTL), `en`
- [x] 1.5 Use logical CSS properties (`ms-*`, `ps-*`, `start`/`end`) for RTL
- [x] 1.6 Define types for the data model (PLAN.md §6)
- [x] 1.7 Create `seed.json` with the captured menu and prices
- [x] 1.8 Build the localStorage repository layer behind a swappable interface
- [x] 1.9 Set up the Zustand store for box/cart
- [x] 1.10 Build the UI kit: pill buttons, cards, inputs, badges, modal/drawer
- [x] 1.11 Build the layout shell: announcement bar, nav, language switcher, box counter, footer
- [x] 1.12 Optimize photos and copy the ones used into `public/media/`

**Done when:** the app runs, all three languages switch, Arabic is RTL, and seed data loads.

## Milestone 2: Landing page

- [x] 2.1 Motion setup: GSAP + ScrollTrigger, Lenis, Framer Motion, reduced-motion handling
- [x] 2.2 Brand graphics: star-nozzle motif and chocolate-drip SVG
- [x] 2.3 Intro: star loader and drip wipe
- [x] 2.4 Hero: photo/video, masked headline reveal, rotating badge, two CTAs, parallax, cursor glow
- [x] 2.5 Marquee ticker with scroll-velocity speed
- [x] 2.6 Pinned scroll story: Croustillant → Fondant → À volonté
- [x] 2.7 Signature products rail with tilt, magnetic hover and "add to box"
- [x] 2.8 Build-a-box teaser (reuses the component from 3.5)
- [x] 2.9 How it works: 3 steps with drawn SVG connectors
- [x] 2.10 Social proof: photo grid and testimonials marquee
- [x] 2.11 Events/groups band linking to reservation
- [x] 2.12 Find us: address, hours, delivery zone map, floating WhatsApp button
- [x] 2.13 Footer with oversized wordmark and drip edge
- [x] 2.14 Custom cursor (desktop only) and drip page transitions

**Done when:** every section works in FR/AR/EN, on mobile and desktop, and is readable with reduced motion on.

## Milestone 3: Menu and boxes

### Menu
- [x] 3.1 Menu page with sticky category chips and scroll-spy
- [x] 3.2 Product rows/cards with price, description, tags (icon + text) and "Épuisé" state
- [x] 3.3 Grid/list toggle, show-photos toggle, text-size control
- [x] 3.4 Locale-aware DA price formatting and a print stylesheet

### Boxes and ordering
- [x] 3.5 Build-a-box component: size, churros, sauces, ice-cream cups, live total
- [x] 3.6 Box drawer connected to the nav counter
- [x] 3.7 Pickup or delivery choice, with zone, fee, minimum and time slot
- [x] 3.8 Customer form with Algerian phone validation (React Hook Form + Zod)
- [x] 3.9 Order summary and "Envoyer via WhatsApp" `wa.me` link
- [x] 3.10 Save the order to the repository so it appears in the admin

**Done when:** a user can fill a box, open a correct WhatsApp message, and the order is stored.

## Milestone 4: Reservation

- [x] 4.1 Stepper: date → time → guests → contact details → confirmation
- [x] 4.2 Accessible date picker using admin hours, closures and slot capacity
- [x] 4.3 Event/group variant: occasion, headcount, budget, notes
- [x] 4.4 Validation and error messages in FR/AR/EN
- [x] 4.5 Confirmation screen with summary, add-to-calendar and WhatsApp confirm
- [x] 4.6 Save the reservation to the repository
- [x] 4.7 `/events` anchor to the event section

**Done when:** both a table and an event reservation can be completed and are stored.

## Milestone 5: Admin

- [x] 5.1 Mock login with labelled demo credentials, route guard, role placeholder
- [x] 5.2 Admin layout: sidebar, mobile-friendly
- [x] 5.3 Dashboard: today's orders and reservations, open/closed toggle, sold-out toggles, top items
- [x] 5.4 Products CRUD: 3 languages, category, price, photo, tags, availability, featured
- [x] 5.5 Categories: order and visibility
- [x] 5.6 Prices: bulk inline editor with undo
- [x] 5.7 Box templates: size, composition, price
- [x] 5.8 Orders: list and status workflow
- [x] 5.9 Reservations: list, calendar, confirm/decline
- [x] 5.10 Delivery: zones, fees, minimums
- [x] 5.11 Hours: weekly schedule, exceptions, slot capacity
- [x] 5.12 Content: hero text, ticker, promo badge, banners, announcement bar
- [x] 5.13 Media library
- [x] 5.14 Settings: contact, socials, languages, WhatsApp number
- [x] 5.15 "Reset demo data" button

**Done when:** every admin change shows up immediately on the public pages in the same browser.

## Milestone 6: Polish, QA and demo

- [x] 6.1 Responsive pass at 360 / 768 / 1440 px
- [x] 6.2 RTL pass on every page
- [x] 6.3 Playwright screenshots of every page in FR/AR/EN at all three widths
- [x] 6.4 Playwright flows: box order, reservation + validation errors, admin price edit, sold-out, language switch
- [x] 6.5 axe-core: no critical or serious violations; contrast check on every brand pairing
- [ ] 6.6 Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95; LCP < 2.5 s; hero video ≤ 1.5 MB (Performance 93–96, Accessibility 100, SEO 100; LCP 2.6–3.1 s locally, still over target. No hero video yet.)
- [x] 6.7 Reduced-motion run: no scroll-jacking, all content readable
- [x] 6.8 Grep check: no color literals outside the brand files
- [ ] 6.9 Deploy a preview to Vercel or Netlify (needs the client's OK on using their photos) — photos approved 17 Dec 2026, ready to do
- [x] 6.10 Write walkthrough notes for the client

**Done when:** all checks pass and there's a link to show the client.

## Milestone 7: UI review (17 Dec 2026)

Review of every page at 1440 px and 375 px, in French and Arabic, against current restaurant and food-ordering sites. Ordered by priority inside each group.

### Bugs to fix first

- [x] 7.1 Hero title is cut off on phones in French: "Croustillant," loses 19 to 39 px at 360 to 414 px wide (EN and AR fit). Lower the hero font size on small screens or let the word shrink to fit
- [x] 7.2 French punctuation wraps onto a new line ("? Une équipe à régaler"). Use a narrow no-break space before `?`, `!`, `:` and `;` in `fr.json`
- [x] 7.3 Churros Big Family (12 pieces) can't be added to a 6 box, and the button just says "Ne rentre pas dans ta box". Offer to switch to a 12 box in one tap
- [x] 7.4 Footer links on phones read in a jumbled order (Menu, Réservation, Finaliser ma commande, Boxes…) and "Finaliser ma commande" wraps. Group them in columns that read top to bottom
- [x] 7.5 The footer slogan asks for Baloo Bhaijaan at weight 400, but only 700 is loaded. Set it to 700

### Header and navigation

- [ ] 7.6 Highlight the current page in the menu bar and the phone menu (none is marked today)
- [ ] 7.7 Make the header sticky, shrinking to a slimmer bar with a white background once the page scrolls. On the long menu page there's no way back to navigation
- [ ] 7.8 Nav labels are 14 px caps next to an 80 px logo and look faint; go a size up and to semibold
- [ ] 7.9 Phone menu: dim the page behind it, close it on a tap outside, and stop the page scrolling while it's open
- [ ] 7.10 Since the 0/6 counter is gone, show a small count on the "Commander" button when the box has churros in it
- [ ] 7.11 Arabic header shows "CHURROS SÉTIF" in Latin caps. Use the Arabic name or keep just the logo

### Menu page

- [ ] 7.12 The toolbar (Liste, Grille, Photos, Taille du texte, Imprimer) looks like developer controls and takes three rows on phones. Keep one list/grid switch, and move text size and print into a small "Options" menu or drop them
- [ ] 7.13 "Photos" uses the same filled style as the selected view, so it's unclear what is on. Make it a switch
- [ ] 7.14 Two dark tones fight: the selected category is cocoa, the buttons are brown. Use one
- [ ] 7.15 Cards are uneven: some have photos, most don't, and heights vary. Use a compact row layout for categories without photos (sauces, brownies, drinks) and keep photo cards for churros and ice cream
- [ ] 7.16 Most items have no description. Add one short line each (what's in it, size)
- [ ] 7.17 Brownies and drinks have no add button while sauces do. Either make them orderable or add a line saying they're served in the shop
- [ ] 7.18 Sticky category bar: add a shadow once it sticks, and scroll the active category into view on phones

### Home page

- [ ] 7.19 The home page repeats the whole box builder (7 cards plus the box), which makes it very long. Replace it with a short teaser (box illustration, 3 favourites, a button to /boxes)
- [ ] 7.20 Story chapters on desktop leave a wide empty gap between text and photo, and the stat labels (14 px) are tiny beside the 48 px numbers. Make the photo larger and the labels bigger
- [ ] 7.21 "Comment ça marche" connector lines show as broken dashes between the steps. Draw one clean line or remove them
- [ ] 7.22 Reviews are dashed boxes saying "Exemple d'avis, à remplacer", which looks unfinished in a demo. Hide the section until there are real reviews
- [ ] 7.23 "Viens nous voir": replace the delivery placeholder circle with a map image linking to Google Maps, a "Itinéraire" button, and an "Ouvert maintenant / Fermé" label
- [ ] 7.24 "Les préférés de la maison" scrolls sideways with no hint on desktop. Add previous/next arrows
- [ ] 7.25 Hero buttons are small next to the headline. Make them larger
- [ ] 7.26 Product names use Unbounded in the home carousel and Figtree on the menu. Use Figtree semibold everywhere for product names

### Boxes page

- [ ] 7.27 On phones the box sits above seven cards, so you can't see it fill while adding. Add a bar fixed to the bottom of the screen: "3/6 · 750 DA · Continuer"
- [ ] 7.28 "Sauces et glaces" are plain list rows under the photo cards. Style them as small cards or chips to match
- [ ] 7.29 The checkout block shows "Ajoute au moins un produit" with a big empty gap while the box is empty. Hide it until there's something in the box

### Reservation page

- [ ] 7.30 In event mode the page still says "Réserver" and "Personnes". Use "Organiser un événement" and "Invités"
- [ ] 7.31 Unavailable days are only slightly lighter than available ones. Make the difference clearer, and give the selected day a filled style

### Typography

- [ ] 7.32 The menu page alone uses 5 body sizes and 4 weights. Settle on 14 / 16 / 18 / 22 px and two weights (400, 600)
- [ ] 7.33 Unbounded is very wide: keep it for headings 28 px and up only, never for labels, numbers or product names
- [ ] 7.34 Spaced caps appear in the header, footer and phone menu at different sizes and spacings. Use one style

### Missing basics of a modern site

- [ ] 7.35 Favicon and phone home-screen icon (the site has none)
- [ ] 7.36 Link preview image and text, so links shared on WhatsApp and Instagram show a photo and the name
- [ ] 7.37 Google business data (address, hours, phone, menu link) in the page, so the shop shows up properly in search
- [ ] 7.38 `sitemap.xml`, `robots.txt` and language alternates for each page
- [ ] 7.39 A branded "page not found" page
- [ ] 7.40 A short confirmation when adding from the menu ("Ajouté à ta box", with a link to it)

**Done when:** every item above is fixed or dropped on purpose, and the screenshot review at 360, 768 and 1440 px shows no clipped text.

## Waiting on the client

These don't block development. Use labelled placeholders until they arrive.

- [ ] Original logo file (then finalize exact colors in 0.6)
- [ ] Opening hours
- [ ] WhatsApp number (is it 0553 37 60 81?)
- [ ] Whether they deliver, plus zones, fees and minimums
- [ ] Whether they take reservations and events, plus capacity
- [ ] Current menu and prices (captured prices are from 2025), including tiramisu, cheesecake, cookies, milkshake
- [ ] Whether waffles and bubble tea are still sold
- [x] Permission to use their Instagram photos (given 17 Dec 2026)
- [ ] A landscape hero photo or video, and a photo of the chocolate fountain
- [ ] Permission to quote any named customer as a testimonial

## Out of scope (phase 2)

Real backend and database, real authentication, payments, domain and production hosting.
