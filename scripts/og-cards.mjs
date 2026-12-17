// Renders the link-preview cards (what WhatsApp, Messenger, Instagram… show for a shared link)
// into public/og/<locale>.jpg, at 1200 × 630, with the site's own fonts and colours.
// Needs the dev server running: npm run dev, then node scripts/og-cards.mjs
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const origin = process.env.ORIGIN ?? "http://localhost:3000";
const read = async (locale) => JSON.parse(await readFile(`src/i18n/${locale}.json`, "utf8"));
const address = {
  fr: "Park Mall Sétif, 2ème étage",
  en: "Park Mall Sétif, 2nd floor",
  ar: "بارك مول سطيف، الطابق الثاني",
};

const card = ({ locale, tagline, star }) => {
  const rtl = locale === "ar";
  const display = rtl ? "var(--font-baloo)" : "var(--font-unbounded)";
  const body = rtl ? "var(--font-plex-arabic)" : "var(--font-figtree)";
  const starSvg = (style) =>
    `<svg viewBox="0 0 100 100" style="position:absolute;${style}"><path d="${star}" fill="currentColor"/></svg>`;
  return `
  <div id="card" dir="${rtl ? "rtl" : "ltr"}" style="position:relative;width:1200px;height:630px;overflow:hidden;
      background:var(--color-inverse);color:var(--color-on-inverse);font-family:${body}">
    <div style="position:absolute;inset:0;background:radial-gradient(60% 80% at ${rtl ? "18%" : "82%"} 50%,
        color-mix(in oklab, var(--color-brand) 28%, transparent), transparent 70%)"></div>
    <div style="color:var(--color-brand);opacity:.22">
      ${starSvg(`width:150px;top:-40px;inset-inline-end:430px;rotate:12deg`)}
      ${starSvg(`width:46px;top:70px;inset-inline-end:40px;rotate:30deg`)}
    </div>

    <div style="position:absolute;top:0;bottom:0;inset-inline-end:0;width:540px">
      <div style="position:absolute;top:110px;inset-inline-end:236px;width:262px;height:350px;rotate:${rtl ? 6 : -6}deg;
          border-radius:28px;overflow:hidden;border:8px solid var(--color-page);box-shadow:0 30px 60px rgb(0 0 0 / .45)">
        <img src="/media/ice-cream-churros.jpg" style="width:100%;height:100%;object-fit:cover">
      </div>
      <div style="position:absolute;top:150px;inset-inline-end:44px;width:282px;height:376px;rotate:${rtl ? -5 : 5}deg;
          border-radius:28px;overflow:hidden;border:8px solid var(--color-page);box-shadow:0 30px 60px rgb(0 0 0 / .5)">
        <img src="/media/churros-box-sauces.jpg" style="width:100%;height:100%;object-fit:cover">
      </div>
    </div>

    <div style="position:absolute;top:64px;bottom:60px;inset-inline-start:72px;width:600px;display:flex;flex-direction:column">
      <div style="width:104px;height:104px;border-radius:999px;background:var(--color-page);display:grid;place-items:center;
          overflow:hidden;box-shadow:0 0 0 6px color-mix(in oklab, var(--color-brand) 45%, transparent)">
        <img src="/brand/logo.jpg" style="width:92px">
      </div>
      <h1 style="margin:40px 0 0;font-family:var(--font-unbounded);font-weight:700;font-size:74px;line-height:1;
          letter-spacing:-0.02em;text-align:${rtl ? "right" : "left"}" dir="ltr">Churros Sétif</h1>
      <p style="margin:22px 0 0;font-family:${display};font-weight:700;font-size:${rtl ? 44 : 32}px;line-height:1.25;
          color:var(--color-on-inverse-accent);max-width:${rtl ? "none" : "15ch"}">${tagline}</p>
      <div style="margin-top:auto;display:flex;align-items:center;gap:22px">
        <span style="display:inline-flex;align-items:center;gap:12px;padding:12px 22px;border-radius:999px;
            background:var(--color-brand);color:var(--color-on-brand);font-weight:700;font-size:24px">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4"
            stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/>
            <circle cx="12" cy="9.5" r="2.5"/></svg>
          ${address[locale]}
        </span>
        <span lang="ar" dir="rtl" style="font-family:var(--font-baloo);font-weight:700;font-size:34px;
            color:var(--color-on-inverse-accent)">ذوق تفهم</span>
      </div>
    </div>
  </div>`;
};

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const locale of ["fr", "en", "ar"]) {
  const tagline = (await read(locale)).home.title;
  await page.goto(`${origin}/${locale}`, { waitUntil: "networkidle" });
  const star = await page.evaluate(() =>
    document.querySelector('svg[viewBox="0 0 100 100"] path').getAttribute("d"),
  );
  await page.evaluate((html) => {
    document.querySelectorAll("nextjs-portal, [data-nextjs-toast]").forEach((n) => n.remove());
    document.body.innerHTML = html;
    document.body.style.margin = "0";
  }, card({ locale, tagline, star }));
  await page.evaluate(async () => {
    const css = getComputedStyle(document.documentElement);
    const families = ["--font-unbounded", "--font-baloo", "--font-figtree", "--font-plex-arabic"];
    await Promise.all(
      families.map((v) => document.fonts.load(`700 40px ${css.getPropertyValue(v)}`, "Churros ذوق")),
    );
    await Promise.all([...document.images].map((img) => img.decode()));
    await document.fonts.ready;
  });
  await page.locator("#card").screenshot({ path: `public/og/${locale}.jpg`, type: "jpeg", quality: 88 });
  console.log(`public/og/${locale}.jpg`);
}
await browser.close();
