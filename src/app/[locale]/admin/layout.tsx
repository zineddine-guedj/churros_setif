import { redirect } from "next/navigation";

export const metadata = { robots: { index: false, follow: false } };

/** The back office is in French only. */
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  if ((await params).locale !== "fr") redirect("/fr/admin");
  return children;
}
