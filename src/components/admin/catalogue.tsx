"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/data/repo";
import type { BoxTemplate, Category, Media, Product } from "@/data/types";
import { move, parseAmount } from "@/lib/admin";
import { newId } from "@/lib/order";
import { Danger, Field, LocalizedField, Page, Panel, Saved, Toggle, field, useMutate } from "./kit";

/** Photos that ship with the site, in public/media/. */
const builtIn: Media[] = [
  "box-mona-lisa",
  "box-with-drink",
  "churros-box-open",
  "churros-box-sauces",
  "churros-closeup",
  "churros-kids",
  "churros-loaded",
  "frappuccino",
  "ice-cream-churros",
  "ice-cream-cone",
  "iced-coffee",
  "iced-latte",
  "mojito",
  "orange-juice",
  "season-juice",
  "shop-mona-lisa",
  "tiramisu",
].map((name) => ({ id: name, name, src: `/media/${name}.jpg` }));

const blank = () => ({ fr: "", ar: "", en: "" });

function PhotoSelect({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const uploaded = useSiteData("media") ?? [];
  const all = [...uploaded, ...builtIn];
  return (
    <Field label="Photo">
      <select
        className={field}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value="">Sans photo</option>
        {value && !all.some((m) => m.src === value) && (
          <option value={value}>Photo actuelle</option>
        )}
        {all.map((m) => (
          <option key={m.id} value={m.src}>
            {m.name}
          </option>
        ))}
      </select>
    </Field>
  );
}

function ProductForm({
  initial,
  categories,
  onSave,
  onCancel,
}: {
  initial: Product;
  categories: Category[];
  onSave: (p: Product) => void;
  onCancel: () => void;
}) {
  const [p, setP] = useState(initial);
  const [price, setPrice] = useState(initial.id ? String(initial.price) : "");
  const [pieces, setPieces] = useState(initial.pieces ? String(initial.pieces) : "");
  const [tags, setTags] = useState(initial.tags.join(", "));
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseAmount(price);
    const count = pieces.trim() ? parseAmount(pieces) : 0;
    if (!p.name.fr.trim()) return setError("Indique au moins le nom en français.");
    if (amount === null) return setError("Le prix doit être un nombre entier de dinars.");
    if (count === null)
      return setError("Le nombre de churros doit être un nombre entier, ou vide.");
    const fr = p.name.fr.trim();
    const { pieces: _old, ...rest } = p;
    void _old;
    onSave({
      ...rest,
      id: p.id || newId(),
      name: { fr, ar: p.name.ar.trim() || fr, en: p.name.en.trim() || fr },
      price: amount,
      ...(count ? { pieces: count } : {}),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
  }

  return (
    <Panel>
      <form noValidate onSubmit={submit} className="space-y-4">
        <h2 className="text-base">
          {initial.id ? `Modifier « ${initial.name.fr} »` : "Nouveau produit"}
        </h2>
        <LocalizedField label="Nom" value={p.name} onChange={(name) => setP({ ...p, name })} />
        <LocalizedField
          label="Description"
          value={p.desc}
          onChange={(desc) => setP({ ...p, desc })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Catégorie">
            <select
              className={field}
              value={p.categoryId}
              onChange={(e) => setP({ ...p, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.fr}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Prix (DA)">
            <input
              className={field}
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </Field>
          <Field label="Churros par portion (vide si ce ne sont pas des churros)">
            <input
              className={field}
              inputMode="numeric"
              value={pieces}
              onChange={(e) => setPieces(e.target.value)}
            />
          </Field>
          <Field label="Étiquettes, séparées par des virgules (hot, iced, share, kids…)">
            <input className={field} value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          <PhotoSelect value={p.image} onChange={(image) => setP({ ...p, image })} />
        </div>
        <div className="flex flex-wrap gap-x-8">
          <Toggle
            label="Disponible"
            checked={p.available}
            onChange={(available) => setP({ ...p, available })}
          />
          <Toggle
            label="Mis en avant"
            checked={p.featured}
            onChange={(featured) => setP({ ...p, featured })}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Enregistrer</Button>
          <Button variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export function Products() {
  const products = useSiteData("products");
  const categories = useSiteData("categories");
  const { mutate, notice } = useMutate();
  const [editing, setEditing] = useState<Product | null>(null);
  if (!products || !categories) return null;

  return (
    <Page title="Produits">
      {notice}
      {editing ? (
        <ProductForm
          key={editing.id}
          initial={editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSave={async (p) => {
            const ok = await mutate("products", (list) =>
              list.some((x) => x.id === p.id)
                ? list.map((x) => (x.id === p.id ? p : x))
                : [...list, p],
            );
            if (ok) setEditing(null);
          }}
        />
      ) : (
        <>
          <Button
            onClick={() =>
              setEditing({
                id: "",
                categoryId: categories[0]?.id ?? "",
                name: blank(),
                desc: blank(),
                price: 0,
                image: null,
                tags: [],
                available: true,
                featured: false,
              })
            }
          >
            Ajouter un produit
          </Button>
          <ul className="space-y-2">
            {products.map((p) => (
              <li key={p.id}>
                <Panel className="flex flex-wrap items-center gap-3">
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold">{p.name.fr}</p>
                    <p className="text-xs text-text-muted">
                      {categories.find((c) => c.id === p.categoryId)?.name.fr ?? "Sans catégorie"},{" "}
                      {p.price} DA{p.available ? "" : ", épuisé"}
                    </p>
                  </div>
                  <Button variant="outline" className="text-sm" onClick={() => setEditing(p)}>
                    Modifier
                  </Button>
                  <Danger
                    confirm={`Supprimer « ${p.name.fr} » ?`}
                    onConfirm={() =>
                      mutate("products", (list) => list.filter((x) => x.id !== p.id))
                    }
                  >
                    Supprimer
                  </Danger>
                </Panel>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}

export function Categories() {
  const categories = useSiteData("categories");
  const { mutate, notice } = useMutate();
  if (!categories) return null;
  const sorted = [...categories].sort((a, b) => a.order - b.order);
  const arrow =
    "grid size-[var(--tap-target)] place-items-center rounded-full border-2 border-border transition-colors not-disabled:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <Page
      title="Catégories"
      hint="L’ordre ici est celui du menu. Une catégorie masquée disparaît du site avec ses produits."
    >
      {notice}
      <ul className="space-y-2">
        {sorted.map((c, i) => (
          <li key={c.id}>
            <Panel className="flex flex-wrap items-center gap-3">
              <p className="min-w-32 flex-1 font-semibold">{c.name.fr}</p>
              <Toggle
                label="Visible"
                checked={c.visible}
                onChange={(visible) =>
                  mutate("categories", (list) =>
                    list.map((x) => (x.id === c.id ? { ...x, visible } : x)),
                  )
                }
              />
              <button
                type="button"
                className={arrow}
                disabled={i === 0}
                aria-label={`Monter ${c.name.fr}`}
                onClick={() => mutate("categories", (list) => move(list, c.id, -1))}
              >
                ↑
              </button>
              <button
                type="button"
                className={arrow}
                disabled={i === sorted.length - 1}
                aria-label={`Descendre ${c.name.fr}`}
                onClick={() => mutate("categories", (list) => move(list, c.id, 1))}
              >
                ↓
              </button>
            </Panel>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function Prices() {
  const products = useSiteData("products");
  const { mutate, notice } = useMutate();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  /** One entry per save: the prices as they were before it. */
  const [history, setHistory] = useState<Record<string, number>[]>([]);
  const [saved, setSaved] = useState(false);
  if (!products) return null;

  const edited = Object.entries(drafts);
  const invalid = edited.some(([, v]) => parseAmount(v) === null);

  async function save() {
    const before: Record<string, number> = {};
    const ok = await mutate("products", (list) =>
      list.map((p) => {
        if (!(p.id in drafts)) return p;
        before[p.id] = p.price;
        return { ...p, price: parseAmount(drafts[p.id])! };
      }),
    );
    if (!ok) return;
    setHistory([...history, before]);
    setDrafts({});
    setSaved(true);
  }
  async function undo() {
    const previous = history[history.length - 1];
    const ok = await mutate("products", (list) =>
      list.map((p) => (p.id in previous ? { ...p, price: previous[p.id] } : p)),
    );
    if (!ok) return;
    setHistory(history.slice(0, -1));
    setSaved(false);
  }

  return (
    <Page
      title="Prix"
      hint="Modifie autant de prix que tu veux, puis enregistre. « Annuler » revient à l’état d’avant le dernier enregistrement."
    >
      {notice}
      <ul className="space-y-2">
        {products.map((p) => (
          <li key={p.id}>
            <label className="flex items-center gap-3 rounded-lg bg-surface p-2 ps-4">
              <span className="min-w-0 flex-1 text-sm font-semibold">{p.name.fr}</span>
              <input
                className={`${field} !w-28 text-end tabular-nums`}
                inputMode="numeric"
                value={drafts[p.id] ?? String(p.price)}
                aria-invalid={
                  p.id in drafts && parseAmount(drafts[p.id]) === null ? true : undefined
                }
                onChange={(e) => {
                  setSaved(false);
                  setDrafts({ ...drafts, [p.id]: e.target.value });
                }}
              />
              <span className="text-sm">DA</span>
            </label>
          </li>
        ))}
      </ul>
      {invalid && (
        <p role="alert" className="text-sm text-error">
          Chaque prix doit être un nombre entier de dinars.
        </p>
      )}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 bg-page py-3">
        <Button disabled={!edited.length || invalid} onClick={save}>
          Enregistrer les prix
        </Button>
        <Button variant="outline" disabled={!history.length} onClick={undo}>
          Annuler
        </Button>
        <Saved show={saved} />
      </div>
    </Page>
  );
}

function BoxForm({
  initial,
  products,
  onSave,
  onCancel,
}: {
  initial: BoxTemplate;
  products: Product[];
  onSave: (b: BoxTemplate) => void;
  onCancel: () => void;
}) {
  const [b, setB] = useState({ ...initial, items: initial.items ?? {} });
  const [size, setSize] = useState(initial.id ? String(initial.size) : "");
  const [price, setPrice] = useState(initial.id ? String(initial.price) : "");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const s = parseAmount(size),
      amount = parseAmount(price);
    if (!b.name.fr.trim()) return setError("Indique au moins le nom en français.");
    if (!s) return setError("La taille doit être un nombre de churros, au moins 1.");
    if (amount === null) return setError("Le prix doit être un nombre entier de dinars.");
    const fr = b.name.fr.trim();
    onSave({
      ...b,
      id: b.id || `box-${newId()}`,
      name: { fr, ar: b.name.ar.trim() || fr, en: b.name.en.trim() || fr },
      size: s,
      price: amount,
      items: Object.fromEntries(Object.entries(b.items).filter(([, n]) => n > 0)),
    });
  }

  return (
    <Panel>
      <form noValidate onSubmit={submit} className="space-y-4">
        <h2 className="text-base">
          {initial.id ? `Modifier « ${initial.name.fr} »` : "Nouvelle box"}
        </h2>
        <LocalizedField label="Nom" value={b.name} onChange={(name) => setB({ ...b, name })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Nombre de churros">
            <input
              className={field}
              inputMode="numeric"
              value={size}
              onChange={(e) => setSize(e.target.value)}
            />
          </Field>
          <Field label="Prix (DA)">
            <input
              className={field}
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </Field>
          <PhotoSelect value={b.image} onChange={(image) => setB({ ...b, image })} />
        </div>
        <fieldset>
          <legend className="text-sm font-semibold">Composition (nombre de portions)</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {products
              .filter((p) => p.pieces || p.categoryId === "toppings")
              .map((p) => (
                <Field key={p.id} label={p.name.fr}>
                  <input
                    className={field}
                    type="number"
                    min={0}
                    value={b.items[p.id] ?? 0}
                    onChange={(e) =>
                      setB({
                        ...b,
                        items: {
                          ...b.items,
                          [p.id]: Math.max(0, Math.floor(Number(e.target.value))),
                        },
                      })
                    }
                  />
                </Field>
              ))}
          </div>
        </fieldset>
        <Toggle
          label="Proposée sur la page Boxes"
          checked={!!b.visible}
          onChange={(visible) => setB({ ...b, visible })}
        />
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Enregistrer</Button>
          <Button variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export function Boxes() {
  const templates = useSiteData("boxTemplates");
  const products = useSiteData("products");
  const { mutate, notice } = useMutate();
  const [editing, setEditing] = useState<BoxTemplate | null>(null);
  if (!templates || !products) return null;
  return (
    <Page
      title="Boxes"
      hint="Des box toutes prêtes à prix fixe. Seules celles qui sont « proposées » apparaissent sur le site."
    >
      {notice}
      {editing ? (
        <BoxForm
          key={editing.id}
          initial={editing}
          products={products}
          onCancel={() => setEditing(null)}
          onSave={async (b) => {
            const ok = await mutate("boxTemplates", (list) =>
              list.some((x) => x.id === b.id)
                ? list.map((x) => (x.id === b.id ? b : x))
                : [...list, b],
            );
            if (ok) setEditing(null);
          }}
        />
      ) : (
        <>
          <Button
            onClick={() =>
              setEditing({
                id: "",
                name: blank(),
                size: 0,
                price: 0,
                allowedCategories: [],
                image: null,
                items: {},
                visible: false,
              })
            }
          >
            Ajouter une box
          </Button>
          <ul className="space-y-2">
            {templates.map((b) => (
              <li key={b.id}>
                <Panel className="flex flex-wrap items-center gap-3">
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold">{b.name.fr}</p>
                    <p className="text-xs text-text-muted">
                      {b.size} churros, {b.price} DA, {b.visible ? "proposée" : "masquée"}
                    </p>
                  </div>
                  <Button variant="outline" className="text-sm" onClick={() => setEditing(b)}>
                    Modifier
                  </Button>
                  <Danger
                    confirm={`Supprimer « ${b.name.fr} » ?`}
                    onConfirm={() =>
                      mutate("boxTemplates", (list) => list.filter((x) => x.id !== b.id))
                    }
                  >
                    Supprimer
                  </Danger>
                </Panel>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}

/** Downscales to at most 800px JPEG so a few photos fit in localStorage. */
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.72);
}

export function MediaLibrary() {
  const uploaded = useSiteData("media");
  const { mutate, notice } = useMutate();
  const [error, setError] = useState("");
  if (!uploaded) return null;

  async function add(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setError("");
    let src: string;
    try {
      src = await compress(file);
    } catch {
      return setError("Ce fichier n’est pas une image lisible. Essaie un JPG ou un PNG.");
    }
    await mutate("media", (list) => [{ id: newId(), name: file.name, src }, ...list]);
  }

  const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4";
  return (
    <Page
      title="Photos"
      hint="Dans cette démo, les photos ajoutées restent dans ce navigateur. Choisis-les ensuite dans la fiche d’un produit ou d’une box."
    >
      {notice}
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <label className="inline-flex min-h-[var(--tap-target)] cursor-pointer items-center rounded-full bg-accent px-6 font-semibold text-on-accent has-focus-visible:outline-2">
        Ajouter une photo
        <input type="file" accept="image/*" className="sr-only" onChange={add} />
      </label>
      {uploaded.length > 0 && (
        <>
          <h2 className="text-base">Ajoutées</h2>
          <ul className={grid}>
            {uploaded.map((m) => (
              <li key={m.id} className="space-y-2">
                <div className="relative aspect-square overflow-hidden rounded-md bg-surface">
                  <Image src={m.src} alt={m.name} fill unoptimized className="object-cover" />
                </div>
                <p className="truncate text-xs">{m.name}</p>
                <Danger
                  confirm={`Supprimer « ${m.name} » ? Les produits qui l’utilisent n’auront plus de photo.`}
                  onConfirm={async () => {
                    if (
                      !(await mutate("products", (l) =>
                        l.map((p) => (p.image === m.src ? { ...p, image: null } : p)),
                      ))
                    )
                      return;
                    await mutate("boxTemplates", (l) =>
                      l.map((b) => (b.image === m.src ? { ...b, image: null } : b)),
                    );
                    await mutate("media", (l) => l.filter((x) => x.id !== m.id));
                  }}
                >
                  Supprimer
                </Danger>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="text-base">Photos du site</h2>
      <ul className={grid}>
        {builtIn.map((m) => (
          <li key={m.id}>
            <div className="relative aspect-square overflow-hidden rounded-md bg-surface">
              <Image src={m.src} alt={m.name} fill sizes="12rem" className="object-cover" />
            </div>
            <p className="mt-1 truncate text-xs">{m.name}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
