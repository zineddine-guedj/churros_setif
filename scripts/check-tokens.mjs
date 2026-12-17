// Fails if a color literal appears outside tokens.css, or a physical-direction class breaks RTL.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const allowed = new Set(["src/styles/tokens.css", "src/brand/brand.config.ts"]);
const rules = [
  [/#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(?:rgba?|hsla?|oklch)\(/i, "color literal: use a token"],
  [/(?<![\w-])(?:-?(?:ml|mr|pl|pr|left|right)-[\w[]|text-(?:left|right)\b|border-[lr]\b|rounded-[lr]\b)/, "physical direction class: use ms/me/ps/pe/start/end"],
];
let failed = 0;
for (const entry of readdirSync("src", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(tsx?|css)$/.test(entry.name) || /\.test\.ts$/.test(entry.name)) continue;
  const path = join(entry.parentPath, entry.name);
  if (allowed.has(path)) continue;
  readFileSync(path, "utf8").split("\n").forEach((line, i) => {
    for (const [re, msg] of rules) if (re.test(line)) { failed++; console.log(`${path}:${i + 1}  ${msg}\n    ${line.trim()}`); }
  });
}
console.log(failed ? `${failed} problem(s)` : "tokens + RTL classes ok");
process.exit(failed ? 1 : 0);
