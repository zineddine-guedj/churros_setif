"use client";

import { useEffect } from "react";
import { useBox } from "@/store/box";

/** Loads the saved box from localStorage once the page is on the client. */
export function RestoreBox() {
  useEffect(() => void useBox.persist.rehydrate(), []);
  return null;
}
