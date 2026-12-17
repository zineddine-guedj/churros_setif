import { notFound } from "next/navigation";
import { Boxes, Categories, MediaLibrary, Prices, Products } from "@/components/admin/catalogue";
import { Delivery, HoursEditor, Orders, Reservations } from "@/components/admin/operations";
import { Content, SettingsEditor } from "@/components/admin/site";

const sections: Record<string, React.ComponentType> = {
  orders: Orders,
  reservations: Reservations,
  products: Products,
  categories: Categories,
  prices: Prices,
  boxes: Boxes,
  delivery: Delivery,
  hours: HoursEditor,
  content: Content,
  media: MediaLibrary,
  settings: SettingsEditor,
};

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const Section = Object.hasOwn(sections, section) ? sections[section] : undefined;
  if (!Section) notFound();
  return <Section />;
}
