// Checks every text/background pairing in tokens.css against WCAG 2.x.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const vars = {};
for (const [, name, value] of css.matchAll(/--((?:palette|color)-[\w-]+):\s*([^;]+);/g)) vars[name] ??= value.trim();
const resolve = (name) => {
  const v = vars[name];
  if (!v) throw new Error(`unknown token --${name}`);
  const ref = v.match(/^var\(--([\w-]+)\)$/);
  return ref ? resolve(ref[1]) : v;
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground, background, minimum]. 4.5 = AA text, 7 = AAA (prices), 3 = non-text UI.
const pairs = [
  ["text", "page", 4.5], ["text", "surface", 4.5],
  ["text-muted", "page", 4.5], ["text-muted", "surface", 4.5],
  ["price", "page", 7], ["price", "surface", 7],
  ["on-brand", "brand", 4.5], ["on-accent", "accent", 4.5],
  ["on-inverse", "inverse", 4.5], ["on-inverse-accent", "inverse", 4.5],
  ["error", "page", 4.5],
  ["border", "page", 3], ["focus", "page", 3], ["focus", "surface", 3],
];
let failed = 0;
for (const [fg, bg, min] of pairs) {
  const r = ratio(resolve(`color-${fg}`), resolve(`color-${bg}`));
  const ok = r >= min;
  failed += !ok;
  console.log(`${ok ? "pass" : "FAIL"}  ${fg.padEnd(18)} on ${bg.padEnd(8)} ${r.toFixed(2).padStart(6)}:1  (min ${min})`);
}
process.exit(failed ? 1 : 0);
