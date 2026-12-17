import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/google\.com\/maps/, (route) => route.abort());
  // Slots and "today" depend on the clock. It keeps running from there, since GSAP reads Date.now.
  await page.clock.setSystemTime(new Date(2026, 11, 17, 12, 0));
  page.on("dialog", (d) => d.accept());
});

async function admin(page: Page, section = "") {
  await page.goto("/fr/admin/login");
  await page.getByLabel("Identifiant").fill("admin");
  await page.getByLabel("Mot de passe").fill("churros");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
  if (section) await page.goto(`/fr/admin/${section}`);
}

async function order(page: Page) {
  await page.goto("/fr/menu");
  await page.getByRole("button", { name: "Ajouter à ma box : Churros Classico" }).click();
  await page.getByRole("button", { name: "Ajouter à ma box : Churros Classico" }).click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("churros:v1:box")))
    .toContain('"churros-classico":6');
  await page.goto("/fr/boxes");
  await page.getByLabel("Créneau").selectOption({ index: 1 });
  await page.getByLabel("Nom", { exact: true }).fill("Test Client");
  await page.getByLabel("Téléphone").fill("0661 23 45 67");
  await page.getByRole("button", { name: "Vérifier ma commande" }).click();
  const link = page.getByRole("link", { name: "Envoyer via WhatsApp" });
  const href = (await link.getAttribute("href"))!;
  // Keep the order-saving click handler, drop the navigation to WhatsApp.
  await link.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
  await link.click();
  await expect(page.getByText("Commande enregistrée")).toBeVisible();
  return decodeURIComponent(href);
}

async function book(page: Page) {
  await page.goto("/fr/reservation");
  await page.getByRole("button", { name: /vendredi 18 décembre/ }).click();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByText("19:00", { exact: true }).click();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Nombre de personnes").fill("4");
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Nom", { exact: true }).fill("Test Table");
  await page.getByLabel("Téléphone").fill("0661234567");
  await page.getByRole("button", { name: "Réserver la table" }).click();
  await expect(page.getByText("Demande de table enregistrée")).toBeVisible();
}

test.describe("public site", () => {
  test("box order produces the right WhatsApp message", async ({ page }) => {
    const message = await order(page);
    expect(message).toContain("2 × Churros Classico (500 DA)");
    expect(message).toContain("Total: 500 DA");
    expect(message).toContain("+213661234567");
  });

  test("checkout shows validation errors", async ({ page }) => {
    await page.goto("/fr/menu");
    await page.getByRole("button", { name: "Ajouter à ma box : Churros Classico" }).click();
    await page.goto("/fr/boxes");
    await page.getByRole("button", { name: "Vérifier ma commande" }).click();
    await expect(page.getByText("Choisis un créneau.")).toBeVisible();
    await expect(page.getByText("Indique ton nom.")).toBeVisible();
    await expect(page.getByText(/numéro de mobile algérien valide/)).toBeVisible();
  });

  test("table reservation, with validation errors on the way", async ({ page }) => {
    await page.goto("/fr/reservation");
    const next = page.getByRole("button", { name: "Continuer" });
    await next.click();
    await expect(page.getByText("Choisis une date.")).toBeVisible();
    await page.getByRole("button", { name: /vendredi 18 décembre/ }).click();
    await next.click();
    await next.click();
    await expect(page.getByText("Choisis une heure.")).toBeVisible();
    await page.getByText("19:00", { exact: true }).click();
    await next.click();
    await page.getByLabel("Nombre de personnes").fill("999");
    await next.click();
    await expect(page.getByText(/Il ne reste que 20 places/)).toBeVisible();
    await page.getByLabel("Nombre de personnes").fill("4");
    await next.click();
    await page.getByRole("button", { name: "Réserver la table" }).click();
    await expect(page.getByText("Indique ton nom.")).toBeVisible();
    await page.getByLabel("Nom", { exact: true }).fill("Test Table");
    await page.getByLabel("Téléphone").fill("0661234567");
    await page.getByRole("button", { name: "Réserver la table" }).click();
    await expect(page.getByText("Demande de table enregistrée")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ajouter au calendrier" })).toBeVisible();
  });

  test("footer button pauses the looping animations, and remembers it", async ({ page }) => {
    await page.goto("/fr");
    await page.getByRole("button", { name: "Mettre les animations en pause" }).click();
    await expect(page.locator(".reviews-track")).toHaveCSS("animation-play-state", "paused");
    await page.reload();
    await expect(page.getByRole("button", { name: "Relancer les animations" })).toBeVisible();
  });

  test("find us shows today's status, directions and a call button", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.getByText("Ouvert, jusqu’à 22:00".replace("’", "'"))).toBeVisible();
    await expect(page.getByRole("link", { name: "Itinéraire" })).toHaveAttribute(
      "href",
      /google\.com\/maps\/dir\/.*Park%20Mall%20S%C3%A9tif/,
    );
    await expect(page.getByRole("link", { name: "Appeler" })).toHaveAttribute("href", /^tel:/);
  });

  test("the hero's second button opens the menu", async ({ page }) => {
    await page.goto("/fr");
    await page.locator("section").first().getByRole("link", { name: "Voir le menu" }).click();
    await expect(page).toHaveURL(/\/fr\/menu$/);
  });

  test("the menu's view buttons are icons that still work", async ({ page }) => {
    await page.goto("/fr/menu");
    await expect(page.getByLabel("Taille du texte")).toHaveCount(0);
    for (const name of ["Liste", "Grille", "Photos"]) {
      const button = page.getByRole("button", { name, exact: true });
      await expect(button.locator("svg")).toBeVisible();
      expect((await button.innerText()).trim()).toBe("");
    }
    await page.getByRole("button", { name: "Grille", exact: true }).click();
    await expect(page.getByRole("button", { name: "Grille", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Photos", exact: true }).click();
    await expect(page.locator("main img")).toHaveCount(0);
  });

  test("menu category chips show how many items each has", async ({ page }) => {
    await page.goto("/fr/menu");
    await expect(page.getByText(/Prix relevés/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Imprimer" })).toHaveCount(0);
    const chips = page.getByRole("navigation", { name: "Catégories" }).getByRole("link");
    const first = chips.first();
    const id = (await first.getAttribute("href"))!.slice(1);
    const items = await page.locator(`section#${id} > ul > li`).count();
    await expect(first.locator("[data-count]")).toHaveText(String(items));
  });

  test("clicking a photo opens a bigger preview that closes again", async ({ page }) => {
    await page.goto("/fr/menu");
    const photo = page.getByRole("button", { name: /Agrandir la photo.*Churros Classico/ });
    await photo.click();
    const preview = page.getByRole("dialog");
    await expect(preview.getByRole("img", { name: "Churros Classico" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(preview).toBeHidden();
    await expect(photo).toBeFocused();

    await photo.click();
    await page.getByRole("dialog").getByRole("button", { name: "Fermer" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.goto("/fr");
    await page
      .getByRole("button", { name: /Agrandir la photo/ })
      .first()
      .click();
    await expect(page.getByRole("dialog").getByRole("img")).toBeVisible();
  });

  test("home: no box builder, no pinned scroll, promises and headings reveal", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(".pack-card")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Compose ta box" })).toHaveCount(0);
    // The cards stay hidden until scrolled near, so scroll to the section title.
    await page.getByRole("heading", { name: "Nos trois promesses" }).scrollIntoViewIfNeeded();
    for (const title of ["Croustillant", "Fondant", "À volonté"])
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.locator("[data-count]").first()).toHaveText("7");
    await page.mouse.wheel(0, 4000);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    const steps = page.getByRole("heading", { name: "Comment ça marche" });
    await steps.scrollIntoViewIfNeeded();
    await expect(steps).toBeVisible();
    await expect(steps.locator("[data-word]").last()).toHaveCSS("transform", "none", {
      timeout: 5000,
    });
  });

  test("buttons in cards that have not risen yet are still reachable by keyboard", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr");
    await page.waitForLoadState("networkidle");
    const directions = page.getByRole("link", { name: "Itinéraire" });
    await directions.focus();
    await expect(directions).toBeFocused();
  });

  test("shared links show a large preview card in the page's language", async ({ page }) => {
    for (const locale of ["fr", "en", "ar"]) {
      await page.goto(`/${locale}`);
      const meta = (key: string) =>
        page
          .locator(`meta[property="${key}"], meta[name="${key}"]`)
          .first()
          .getAttribute("content");
      expect(await meta("og:image")).toBe(`https://churros-setif.vercel.app/og/${locale}.jpg`);
      expect(await meta("og:image:width")).toBe("1200");
      expect(await meta("og:image:height")).toBe("630");
      expect(await meta("og:title")).toContain("Churros Sétif");
      expect(await meta("og:description")).toBeTruthy();
      expect(await meta("twitter:card")).toBe("summary_large_image");
      const image = await page.request.get(`/og/${locale}.jpg`);
      expect(image.headers()["content-type"]).toBe("image/jpeg");
    }
  });

  test("a pack too big for the box switches to the next box size", async ({ page }) => {
    await page.goto("/fr/menu");
    await page.getByRole("button", { name: /Ajouter.*Churros Big Family/ }).click();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("churros:v1:box")))
      .toMatch(/"size":12.*"churros-big-family":12|"churros-big-family":12.*"size":12/);
  });

  test("on a phone, the menu opens on tap and closes after choosing a page", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/fr");
    const banner = page.getByRole("banner");
    await expect(banner.getByRole("link", { name: "Boxes" })).toBeHidden();
    await banner.getByRole("button", { name: "Ouvrir le menu" }).click();
    await expect(banner.getByRole("link", { name: /English/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(banner.getByRole("link", { name: "Boxes" })).toBeHidden();
    await banner.getByRole("button", { name: "Ouvrir le menu" }).click();
    await banner.getByRole("link", { name: "Boxes" }).click();
    await expect(page).toHaveURL(/\/fr\/boxes/);
    await expect(banner.getByRole("button", { name: "Ouvrir le menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  test("/events opens the event form", async ({ page }) => {
    await page.goto("/fr/events");
    await expect(page).toHaveURL(/reservation\?type=event/);
    await expect(page.getByRole("link", { name: "Un événement" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("language switch flips to RTL and back", async ({ page }) => {
    await page.goto("/fr/menu");
    await page.getByRole("banner").getByRole("link", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page).toHaveURL(/\/ar\/menu/);
    await page.getByRole("banner").getByRole("link", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { name: "The menu" })).toBeVisible();
  });
});

test.describe("admin", () => {
  test("is closed without signing in, and rejects a wrong password", async ({ page }) => {
    await page.goto("/fr/admin/prices");
    await expect(page).toHaveURL(/admin\/login/);
    await page.getByLabel("Identifiant").fill("admin");
    await page.getByLabel("Mot de passe").fill("nope");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page.getByText("Identifiant ou mot de passe incorrect.")).toBeVisible();
  });

  test("price edit shows on the menu, and undo reverts it", async ({ page }) => {
    await admin(page, "prices");
    await page.getByLabel("Churros Classico").fill("275");
    await page.getByRole("button", { name: "Enregistrer les prix" }).click();
    await expect(page.getByText("Enregistré")).toBeVisible();
    const site = await page.context().newPage();
    await site.goto("/fr/menu");
    await expect(site.getByText("275 DA")).toBeVisible();
    await page.getByRole("button", { name: "Annuler" }).click();
    // The open menu tab picks the change up without a reload.
    await expect(site.getByText("275 DA")).toBeHidden();
  });

  test("sold-out toggle shows on the menu", async ({ page }) => {
    await admin(page);
    await page.getByLabel("Churros Classico").uncheck();
    await page.goto("/fr/menu");
    await expect(
      page.locator("li", { hasText: "Churros Classico" }).getByText("Épuisé"),
    ).toBeVisible();
  });

  test("product create, edit and delete", async ({ page }) => {
    await admin(page, "products");
    await page.getByRole("button", { name: "Ajouter un produit" }).click();
    await page.getByRole("group", { name: "Nom" }).getByLabel("Français").fill("Churros Test");
    await page.getByLabel("Prix (DA)").fill("123");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await page.goto("/fr/menu");
    await expect(page.getByText("Churros Test")).toBeVisible();
    await page.goto("/fr/admin/products");
    const row = page.locator("li", { hasText: "Churros Test" });
    await row.getByRole("button", { name: "Modifier" }).click();
    await page.getByLabel("Prix (DA)").fill("456");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(row).toContainText("456 DA");
    await row.getByRole("button", { name: "Supprimer" }).click();
    await expect(row).toHaveCount(0);
  });

  test("hiding a category removes it from the menu", async ({ page }) => {
    await admin(page, "categories");
    await page.locator("li", { hasText: "Brownies" }).getByLabel("Visible").uncheck();
    await page.goto("/fr/menu");
    await expect(page.getByRole("heading", { name: "Churros", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Brownies" })).toHaveCount(0);
  });

  test("reordering categories reorders the menu", async ({ page }) => {
    await admin(page, "categories");
    await page.getByRole("button", { name: "Descendre Churros" }).click();
    await page.goto("/fr/menu");
    await expect(page.locator("main h2").first()).toHaveText("Glaces");
  });

  test("a ready-made box can be published and ordered", async ({ page }) => {
    await admin(page, "boxes");
    await page
      .locator("li", { hasText: "Box de 6" })
      .getByRole("button", { name: "Modifier" })
      .click();
    await page.getByLabel("Proposée sur la page Boxes").check();
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await page.goto("/fr/boxes");
    await page.getByRole("button", { name: "Ajouter Box de 6" }).click();
    await expect(page.locator("#order")).toContainText("650 DA");
  });

  test("an order appears in the admin and moves through its statuses", async ({ page }) => {
    await order(page);
    await admin(page);
    await expect(page.getByText(/Commandes du jour \(1\)/)).toBeVisible();
    await expect(page.getByText("Churros Classico : 2")).toBeVisible();
    await page.goto("/fr/admin/orders");
    await page.getByRole("button", { name: "Confirmer" }).click();
    await expect(page.getByText("Confirmée")).toBeVisible();
    await page.getByRole("button", { name: "Marquer terminée" }).click();
    await expect(page.getByText("Terminée", { exact: true })).toBeVisible();
  });

  test("a reservation appears in the admin and can be declined", async ({ page }) => {
    await book(page);
    await admin(page, "reservations");
    await expect(page.getByText(/Test Table, 2026-12-18 à 19:00/)).toBeVisible();
    await page.getByRole("button", { name: "Calendrier" }).click();
    await expect(page.getByText("Aucune réservation ce jour-là.")).toBeVisible();
    await page.getByRole("button", { name: /vendredi 18 décembre/ }).click();
    await page.getByRole("button", { name: "Refuser ou annuler" }).click();
    await expect(page.getByText("Annulée")).toBeVisible();
  });

  test("delivery zone edits reach the checkout", async ({ page }) => {
    await admin(page, "delivery");
    await page.getByRole("button", { name: "Modifier" }).click();
    await page.getByLabel("Frais de livraison (DA)").fill("450");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await page.goto("/fr/menu");
    await page.getByRole("button", { name: "Ajouter à ma box : Churros Classico" }).click();
    await page.goto("/fr/boxes");
    await page.getByText("Livraison", { exact: true }).click();
    await expect(page.getByLabel("Zone de livraison")).toContainText("450 DA");
  });

  test("hours edits reach the home page and the date picker", async ({ page }) => {
    await admin(page, "hours");
    await page.getByLabel(/^Vendredi/).uncheck();
    await page.getByRole("button", { name: "Enregistrer les horaires" }).click();
    await expect(page.getByText("Enregistré")).toBeVisible();
    await page.goto("/fr/reservation");
    await expect(page.getByRole("button", { name: /vendredi 18 décembre/ })).toBeDisabled();
    await page.goto("/fr");
    await expect(page.locator("dl")).toContainText("Fermé");
  });

  test("content edits reach the home page", async ({ page }) => {
    await admin(page, "content");
    await page
      .getByRole("group", { name: /Titre de la page/ })
      .getByLabel("Français")
      .fill("Titre de test");
    await page.getByRole("button", { name: "Enregistrer le contenu" }).click();
    await expect(page.getByText("Enregistré")).toBeVisible();
    await page.goto("/fr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Titre de test");
  });

  test("an uploaded photo can be put on a product", async ({ page }) => {
    await admin(page, "media");
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 40, height: 40 } });
    await page
      .locator('input[type="file"]')
      .setInputFiles({ name: "test.png", mimeType: "image/png", buffer: png });
    await expect(page.getByText("test.png")).toBeVisible();
    await page.goto("/fr/admin/products");
    await page
      .locator("li", { hasText: "Churros Classico" })
      .getByRole("button", { name: "Modifier" })
      .click();
    await page.getByLabel("Photo").selectOption({ label: "test.png" });
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await page.goto("/fr/menu");
    await expect(page.locator('#churros img[src^="data:image/jpeg"]')).toHaveCount(1);
  });

  test("settings: WhatsApp number, phone and languages reach the site", async ({ page }) => {
    await admin(page, "settings");
    await page.getByLabel("Téléphone").fill("0770 11 22 33");
    await page.getByLabel(/Numéro WhatsApp/).fill("0770 11 22 33");
    await page.getByLabel("Anglais").uncheck();
    await page.getByRole("button", { name: "Enregistrer les réglages" }).click();
    await expect(page.getByText("Enregistré")).toBeVisible();
    await page.goto("/fr");
    await expect(page.locator("footer")).toContainText("0770 11 22 33");
    await expect(page.getByRole("link", { name: "English" })).toHaveCount(0);
    await page.goto("/en/menu");
    await expect(page).toHaveURL(/\/fr\/menu/);
    expect(await order(page)).toContain("wa.me/213770112233");
  });

  test("pausing the shop stops orders and bookings", async ({ page }) => {
    await admin(page);
    await page.getByLabel(/Ouvert aux commandes/).uncheck();
    await page.goto("/fr/boxes");
    await expect(page.getByText(/en pause pour le moment/)).toBeVisible();
    await page.goto("/fr/reservation");
    await expect(page.getByText(/en pause pour le moment/)).toBeVisible();
  });

  test("reset restores the demo data", async ({ page }) => {
    await admin(page);
    await page.getByLabel("Churros Classico").uncheck();
    await page.goto("/fr/admin/settings");
    await page.getByRole("button", { name: "Réinitialiser les données de démo" }).click();
    await page.goto("/fr/admin");
    await expect(page.getByLabel("Churros Classico")).toBeChecked();
  });
});
