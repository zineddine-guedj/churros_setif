import { expect, test, type Page } from "@playwright/test";

const pages = [
  "/fr",
  "/fr/menu",
  "/fr/boxes",
  "/fr/reservation",
  "/fr/admin",
  "/fr/admin/products",
];

test.beforeEach(async ({ page }) => {
  await page.route(/google\.com\/maps/, (route) => route.abort());
  await page.clock.setFixedTime(new Date(2026, 11, 17, 12, 0));
  // Scroll reveals would change styles mid-check; hover colours still apply with reduced motion.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => sessionStorage.setItem("churros:admin-session", "1"));
});

const props = [
  "background-color",
  "color",
  "border-color",
  "box-shadow",
  "transform",
  "translate",
  "scale",
  "opacity",
  "text-decoration-line",
  "filter",
  "outline-style",
] as const;

/** Every visible, enabled control on the page, tagged so the test can hover it. */
async function controls(page: Page) {
  return page.evaluate(() => {
    const selector =
      'a[href], button:not(:disabled), select:not(:disabled), summary, label:has(> input[type="radio"])';
    return [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          getComputedStyle(el).visibility !== "hidden" &&
          !el.closest("[inert]")
        );
      })
      .map((el, i) => {
        el.dataset.hoverProbe = String(i);
        return i;
      });
  });
}

const styles = (page: Page, i: number) =>
  page.evaluate(
    ([i, props]) => {
      const el = document.querySelector<HTMLElement>(`[data-hover-probe="${i}"]`)!;
      // A control may show its hover on its own box or on what is inside it.
      return [el, ...el.querySelectorAll<HTMLElement>("*")]
        .map((e) => props.map((p) => getComputedStyle(e).getPropertyValue(p)).join("|"))
        .join("/");
    },
    [i, props] as const,
  );

for (const path of pages)
  test(`every control reacts to hover on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.addStyleTag({
      content: "*,*::before,*::after{transition:none!important;animation:none!important}",
    });
    const missing: string[] = [];
    for (const i of await controls(page)) {
      const el = page.locator(`[data-hover-probe="${i}"]`);
      await page.mouse.move(0, 0);
      const before = await styles(page, i);
      await el.hover({ force: true, timeout: 2000 }).catch(() => {});
      if ((await styles(page, i)) === before)
        missing.push(
          await el.evaluate(
            (e) =>
              `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40)}"`,
          ),
        );
    }
    expect(missing).toEqual([]);
  });
