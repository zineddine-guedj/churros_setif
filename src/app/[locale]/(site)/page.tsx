import { setRequestLocale } from "next-intl/server";
import { BuilderTeaser } from "@/components/landing/builder-teaser";
import { ContactButton } from "@/components/landing/contact-button";
import { EventsBand } from "@/components/landing/events-band";
import { FindUs } from "@/components/landing/find-us";
import { Hero } from "@/components/landing/hero";
import { Signature } from "@/components/landing/signature";
import { Social } from "@/components/landing/social";
import { Steps } from "@/components/landing/steps";
import { Story } from "@/components/landing/story";
import { Ticker } from "@/components/landing/ticker";
import { Loader } from "@/components/motion/loader";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return (
    <>
      <Loader />
      <Hero />
      <Ticker />
      <Story />
      <Signature />
      <BuilderTeaser />
      <Steps />
      <Social />
      <EventsBand />
      <FindUs />
      <ContactButton />
    </>
  );
}
