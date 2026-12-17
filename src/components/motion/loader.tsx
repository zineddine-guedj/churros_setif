"use client";

import { useEffect, useState } from "react";
import { Drip } from "./drip";
import { Star } from "./star";

const KEY = "churros:intro-seen";

/** Intro: the star spins, then a sheet of chocolate drips away to reveal the hero. Once per session. */
export function Loader() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const timer = setTimeout(() => setDone(true), seen ? 0 : 2100);
    return () => clearTimeout(timer);
  }, []);
  if (done) return null;
  return (
    <div aria-hidden className="intro pointer-events-none fixed inset-x-0 top-0 z-50 text-inverse">
      <div className="grid h-dvh place-items-center bg-inverse">
        <Star className="intro-star size-28 text-brand" />
      </div>
      <Drip className="-mt-px h-24" />
    </div>
  );
}
