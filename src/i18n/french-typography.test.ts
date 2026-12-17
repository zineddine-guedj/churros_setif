import { describe, expect, it } from "vitest";
import fr from "./fr.json";
import seed from "@/data/seed.json";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

/** French text from the seed: every `fr` field. */
function seedFrench(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(seedFrench);
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) =>
      k === "fr" && typeof v === "string" ? [v] : seedFrench(v),
    );
  return [];
}

// A plain space lets ?, !, : or ; wrap onto the next line on its own.
const loose = / [?!:;]/;

describe("French typography", () => {
  it("uses a no-break space before ? ! : ; in the interface text", () => {
    expect(strings(fr).filter((s) => loose.test(s))).toEqual([]);
  });
  it("uses a no-break space before ? ! : ; in the seeded content", () => {
    expect(seedFrench(seed).filter((s) => loose.test(s))).toEqual([]);
  });
});
