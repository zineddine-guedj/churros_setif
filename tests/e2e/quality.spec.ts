import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const locales = ["fr", "ar", "en"];
const widths = [360, 768, 1440];
const pages = { home: "", menu: "/menu", boxes: "/boxes", reservation: "/reservation" };
const adminSections = [
  "",
  "orders",
  "reservations",
  "products",
  "categories",
  "prices",
  "boxes",
  "delivery",
  "hours",
  "content",
  "media",
  "settings",
];

test.beforeEach(async ({ page }) => {
  await page.route(/google\.com\/maps/, (route) => route.abort());
  await page.clock.setFixedTime(new Date(2026, 11, 17, 12, 0));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => sessionStorage.setItem("churros:admin-session", "1"));
});

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  // Full-page captures need the lazy images too.
  await page.evaluate(async () => {
    const images = [...document.images];
    images.forEach((img) => (img.loading = "eager"));
    await Promise.all(images.map((img) => img.decode().catch(() => {})));
    await document.fonts.ready;
  });
}

test.describe("hero headline is never cut off", () => {
  for (const locale of locales)
    for (const width of [360, 375, 414])
      test(`${locale} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${locale}`);
        await settle(page);
        const cut = await page.evaluate(() =>
          [...document.querySelectorAll("h1 .mask-line")].map(
            (line) => line.firstElementChild!.scrollWidth - line.clientWidth,
          ),
        );
        expect(Math.max(...cut)).toBeLessThanOrEqual(0);
      });
});

test.describe("screenshots, without horizontal overflow", () => {
  for (const locale of locales)
    for (const width of widths)
      for (const [name, path] of Object.entries(pages))
        test(`${name} ${locale} ${width}`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`/${locale}${path}`);
          await settle(page);
          expect(await overflow(page)).toBeLessThanOrEqual(0);
          await expect(page.locator("html")).toHaveAttribute(
            "dir",
            locale === "ar" ? "rtl" : "ltr",
          );
          await page.screenshot({
            path: `test-results-screens/${locale}/${width}-${name}.png`,
            fullPage: true,
          });
        });

  for (const width of widths)
    for (const section of adminSections)
      test(`admin ${section || "dashboard"} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/fr/admin/${section}`);
        await settle(page);
        await expect(page.locator("main h1")).toBeVisible();
        expect(await overflow(page)).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results-screens/admin/${width}-${section || "dashboard"}.png`,
          fullPage: true,
        });
      });
});

test.describe("axe: no critical or serious violations", () => {
  const urls = [
    ...locales.flatMap((l) => Object.values(pages).map((p) => `/${l}${p}`)),
    "/fr/reservation?type=event",
    "/fr/admin/login",
    ...adminSections.map((s) => `/fr/admin/${s}`),
  ];
  for (const url of urls)
    test(url, async ({ page }) => {
      await page.goto(url);
      await settle(page);
      await expect(page.locator("main")).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations
        .filter((v) => v.impact === "critical" || v.impact === "serious")
        .map(
          (v) =>
            `${v.id}: ${v.nodes
              .slice(0, 4)
              .map((n) => `${n.html.slice(0, 160)} -- ${n.failureSummary}`)
              .join(" | ")}`,
        );
      expect(bad).toEqual([]);
    });
});

test("reduced motion: no pinning, no intro, every chapter readable", async ({ page }) => {
  await page.goto("/fr");
  await settle(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator(".intro:visible")).toHaveCount(0);
  for (const title of ["Croustillant", "Fondant", "À volonté"])
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(
    false,
  );
});
