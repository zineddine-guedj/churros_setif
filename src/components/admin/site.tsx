"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { brand, type Locale } from "@/brand/brand.config";
import { repo, useSiteData } from "@/data/repo";
import type { Settings, SiteContent } from "@/data/types";
import { newId, normalizePhone } from "@/lib/order";
import { Danger, Field, LocalizedField, Page, Panel, Saved, Toggle, field, useMutate } from "./kit";

const blank = () => ({ fr: "", ar: "", en: "" });
type Text = SiteContent["hero"];
/** Empty translations fall back to the French text. */
const fill = (t: Text): Text => {
  const fr = t.fr.trim();
  return { fr, ar: t.ar.trim() || fr, en: t.en.trim() || fr };
};

function ContentForm({ initial }: { initial: SiteContent }) {
  const { mutate, notice } = useMutate();
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(false);
  const change = (next: SiteContent) => {
    setSaved(false);
    setC(next);
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: SiteContent = {
      hero: fill(c.hero),
      promo: c.promo?.fr.trim() ? fill(c.promo) : null,
      ticker: c.ticker.filter((t) => t.fr.trim()).map(fill),
      banners: c.banners.filter((b) => b.text.fr.trim()).map((b) => ({ ...b, text: fill(b.text) })),
    };
    if (await mutate("content", () => next)) {
      setC(next);
      setSaved(true);
    }
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {notice}
      <Panel className="space-y-4">
        <LocalizedField
          label="Titre de la page d’accueil (une virgule passe à la ligne)"
          value={c.hero}
          onChange={(hero) => change({ ...c, hero })}
        />
        <LocalizedField
          label="Badge promo (vide : « À volonté »)"
          value={c.promo ?? blank()}
          onChange={(promo) => change({ ...c, promo })}
        />
      </Panel>
      <Panel className="space-y-4">
        <h2 className="text-base">Bandeau défilant</h2>
        {c.ticker.map((t, i) => (
          <div key={i} className="space-y-2 border-t border-border pt-3">
            <LocalizedField
              label={`Message ${i + 1}`}
              value={t}
              onChange={(v) => change({ ...c, ticker: c.ticker.map((x, j) => (j === i ? v : x)) })}
            />
            <Button
              variant="outline"
              className="text-sm"
              onClick={() => change({ ...c, ticker: c.ticker.filter((_, j) => j !== i) })}
            >
              Retirer
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          className="text-sm"
          onClick={() => change({ ...c, ticker: [...c.ticker, blank()] })}
        >
          Ajouter un message
        </Button>
      </Panel>
      <Panel className="space-y-4">
        <h2 className="text-base">Barre d’annonce</h2>
        <p className="text-xs text-text-muted">
          Le site affiche la première annonce visible, en haut de chaque page.
        </p>
        {c.banners.map((b, i) => (
          <div key={b.id} className="space-y-2 border-t border-border pt-3">
            <LocalizedField
              label={`Annonce ${i + 1}`}
              value={b.text}
              onChange={(text) =>
                change({
                  ...c,
                  banners: c.banners.map((x) => (x.id === b.id ? { ...x, text } : x)),
                })
              }
            />
            <div className="flex flex-wrap items-center gap-4">
              <Toggle
                label="Visible"
                checked={b.visible}
                onChange={(visible) =>
                  change({
                    ...c,
                    banners: c.banners.map((x) => (x.id === b.id ? { ...x, visible } : x)),
                  })
                }
              />
              <Button
                variant="outline"
                className="text-sm"
                onClick={() => change({ ...c, banners: c.banners.filter((x) => x.id !== b.id) })}
              >
                Retirer
              </Button>
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          className="text-sm"
          onClick={() =>
            change({ ...c, banners: [...c.banners, { id: newId(), text: blank(), visible: true }] })
          }
        >
          Ajouter une annonce
        </Button>
      </Panel>
      <div className="flex items-center gap-3">
        <Button type="submit">Enregistrer le contenu</Button>
        <Saved show={saved} />
      </div>
    </form>
  );
}

export function Content() {
  const content = useSiteData("content");
  if (!content) return null;
  return (
    <Page title="Contenu">
      <ContentForm initial={content} />
    </Page>
  );
}

const languageNames = { fr: "Français", ar: "Arabe", en: "Anglais" };

function SettingsForm({ initial }: { initial: Settings }) {
  const { mutate, notice } = useMutate();
  const [phone, setPhone] = useState(initial.contact.phone);
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [instagram, setInstagram] = useState(initial.socials.instagram ?? "");
  const [locales, setLocales] = useState<Locale[]>(initial.locales);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const touch = () => {
    setSaved(false);
    setError("");
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const tel = normalizePhone(phone);
    const wa = whatsapp.trim() ? normalizePhone(whatsapp) : null;
    if (!tel) return setError("Le téléphone doit être un mobile algérien (05, 06 ou 07).");
    if (whatsapp.trim() && !wa)
      return setError("Le numéro WhatsApp doit être un mobile algérien, ou vide.");
    if (instagram.trim() && !/^https:\/\//.test(instagram.trim()))
      return setError("Le lien Instagram doit commencer par https://");
    const ok = await mutate("settings", (s) => ({
      ...s,
      contact: { phone: tel },
      whatsapp: wa,
      socials: { ...s.socials, instagram: instagram.trim() },
      locales: brand.locales.filter((l) => l === brand.defaultLocale || locales.includes(l)),
    }));
    if (ok) setSaved(true);
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {notice}
      <Panel className="grid gap-4">
        <Field label="Téléphone">
          <input
            className={field}
            type="tel"
            value={phone}
            onChange={(e) => {
              touch();
              setPhone(e.target.value);
            }}
          />
        </Field>
        <Field label="Numéro WhatsApp pour les commandes et réservations (vide : le client choisit le destinataire)">
          <input
            className={field}
            type="tel"
            value={whatsapp}
            onChange={(e) => {
              touch();
              setWhatsapp(e.target.value);
            }}
          />
        </Field>
        <Field label="Lien Instagram (vide : masqué)">
          <input
            className={field}
            type="url"
            value={instagram}
            onChange={(e) => {
              touch();
              setInstagram(e.target.value);
            }}
          />
        </Field>
      </Panel>
      <Panel>
        <h2 className="text-base">Langues du site</h2>
        {brand.locales.map((l) =>
          l === brand.defaultLocale ? (
            <p
              key={l}
              className="flex min-h-[var(--tap-target)] items-center text-sm font-semibold"
            >
              {languageNames[l]} (langue principale)
            </p>
          ) : (
            <Toggle
              key={l}
              label={languageNames[l]}
              checked={locales.includes(l)}
              onChange={(on) => {
                touch();
                setLocales(on ? [...locales, l] : locales.filter((x) => x !== l));
              }}
            />
          ),
        )}
      </Panel>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit">Enregistrer les réglages</Button>
        <Saved show={saved} />
      </div>
    </form>
  );
}

export function SettingsEditor() {
  const settings = useSiteData("settings");
  // Bumped after a reset, so the form reloads from the seed values.
  const [version, setVersion] = useState(0);
  if (!settings) return null;
  return (
    <Page title="Réglages">
      <SettingsForm key={version} initial={settings} />
      <Panel>
        <h2 className="text-base">Réinitialiser la démo</h2>
        <p className="mb-4 mt-2 text-sm">
          Remet produits, prix, horaires, textes et réglages d’origine, et efface les commandes, les
          réservations et les photos ajoutées dans ce navigateur.
        </p>
        <Danger
          confirm="Effacer toutes les modifications, commandes et réservations de ce navigateur ?"
          onConfirm={async () => {
            await repo.reset();
            // Let the hooks re-read before remounting the form.
            setTimeout(() => setVersion((v) => v + 1), 50);
          }}
        >
          Réinitialiser les données de démo
        </Danger>
      </Panel>
    </Page>
  );
}
