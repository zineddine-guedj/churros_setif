import { setRequestLocale } from "next-intl/server";
import { MenuView } from "@/components/menu/menu-view";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <MenuView />;
}
