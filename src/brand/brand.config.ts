/**
 * Churros Sétif brand facts. Colors, type and spacing live in src/styles/tokens.css.
 * Source: assets/brand-raw/instagram-notes.md. `null` = not yet provided by the client.
 */
export const brand = {
  name: "Churros Sétif",
  /** Where the site lives, for absolute links in shared-link previews. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://churros-setif.vercel.app",
  handle: "churros_setif",
  slogan: { text: "ذوق تفهم", romanized: "dhoug tefhem" },
  tagline: "Churros croustillants, glace fondante & chocolat à volonté",

  contact: {
    phone: { display: "0553 37 60 81", e164: "+213553376081" },
    /** Unconfirmed whether the phone number above is on WhatsApp. */
    whatsapp: null as string | null,
  },
  address: {
    venue: "Park Mall Sétif",
    floor: "2ème étage",
    city: "Sétif",
    country: "DZ",
  },
  socials: {
    instagram: "https://www.instagram.com/churros_setif/",
    facebook: null as string | null,
    tiktok: null as string | null,
  },
  hashtags: ["ذوق_تفهم", "churroslovers", "parkmallsétif", "pausesucrée", "churros_setif"],

  currency: { code: "DZD", label: { fr: "DA", en: "DA", ar: "دج" } },
  locales: ["fr", "ar", "en"],
  defaultLocale: "fr",

  logo: {
    /** Placeholder: 150px Instagram avatar. Replace with the client's original file. */
    src: "/brand/logo.jpg",
    source: "assets/images/logo/logo-avatar-150px.jpg",
    isPlaceholder: true,
    minWidthPx: 96,
    /** Clear space on every side, as a fraction of the logo's height. */
    clearSpace: 0.25,
    /** Mono and reversed versions need the original artwork. */
    mono: null as string | null,
    reversed: null as string | null,
  },

  fonts: {
    display: { latin: "Unbounded", arabic: "Baloo Bhaijaan 2" },
    body: { latin: "Figtree", arabic: "IBM Plex Sans Arabic" },
  },
} as const;

export type Brand = typeof brand;
export type Locale = (typeof brand.locales)[number];
