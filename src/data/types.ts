import type { Locale } from "@/brand/brand.config";

export type Localized = Record<Locale, string>;
export type Category = { id: string; name: Localized; order: number; visible: boolean };
export type Product = {
  id: string;
  categoryId: string;
  name: Localized;
  desc: Localized;
  /** Whole Algerian dinars. */
  price: number;
  /** Churros per pack. Set only on products that fill slots in a box. */
  pieces?: number;
  image: string | null;
  tags: string[];
  available: boolean;
  featured: boolean;
};
export type BoxTemplate = {
  id: string;
  name: Localized;
  size: number;
  price: number;
  allowedCategories: string[];
  image: string | null;
  /** Composition: productId -> number of packs. */
  items: Record<string, number>;
  /** Offered to customers as a ready-made box. */
  visible: boolean;
};
export type Customer = { name: string; phone: string; address?: string };
export type Status = "new" | "confirmed" | "done" | "cancelled";
export type OrderItem = { productId: string; qty: number; unitPrice: number };
export type Order = {
  id: string;
  type: "pickup" | "delivery";
  items: OrderItem[];
  zoneId?: string;
  fee: number;
  total: number;
  slot: string;
  customer: Customer;
  status: Status;
};
export type Reservation = {
  id: string;
  date: string;
  time: string;
  party: number;
  type: "table" | "event";
  customer: Customer;
  notes: string;
  status: Status;
  /** Event requests only. Budget is in whole dinars. */
  occasion?: string;
  budget?: number;
};
export type DeliveryZone = { id: string; name: Localized; fee: number; minOrder: number };
export type Hours = {
  /** day: 0 = Sunday. open/close: "HH:mm". */
  weekly: { day: number; open: string; close: string; closed: boolean }[];
  exceptions: { date: string; closed: boolean; open?: string; close?: string }[];
  slotCapacity: number;
};
export type SiteContent = {
  hero: Localized;
  ticker: Localized[];
  promo: Localized | null;
  banners: { id: string; text: Localized; visible: boolean }[];
};
export type Settings = {
  /** False while the owner has paused orders and bookings. Missing means open. */
  open?: boolean;
  contact: { phone: string };
  socials: Record<string, string>;
  whatsapp: string | null;
  locales: Locale[];
};
export type Media = { id: string; name: string; src: string };
export type SiteData = {
  media: Media[];
  categories: Category[];
  products: Product[];
  boxTemplates: BoxTemplate[];
  orders: Order[];
  reservations: Reservation[];
  deliveryZones: DeliveryZone[];
  hours: Hours;
  content: SiteContent;
  settings: Settings;
};
