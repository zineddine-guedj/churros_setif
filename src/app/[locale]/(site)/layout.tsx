import { RestoreBox } from "@/components/boxes/restore-box";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SmoothScroll />
      <RestoreBox />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
