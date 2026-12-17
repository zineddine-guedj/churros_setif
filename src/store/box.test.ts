import { beforeEach, describe, expect, it } from "vitest";
import { churroCount, useBox } from "./box";

const box = () => useBox.getState();
const addChurros = (n: number) => {
  for (let i = 0; i < n; i++) box().addChurro("classic");
};

describe("box store", () => {
  beforeEach(() => box().clear());

  it("starts as an empty box of 6", () => {
    expect(box().size).toBe(6);
    expect(churroCount(box())).toBe(0);
  });
  it("counts churros across flavours", () => {
    addChurros(2);
    box().addChurro("choco");
    expect(churroCount(box())).toBe(3);
  });
  it("refuses a churro once the box is full", () => {
    addChurros(7);
    expect(churroCount(box())).toBe(6);
  });
  it("removes one churro at a time and drops the flavour at zero", () => {
    addChurros(2);
    box().removeChurro("classic");
    expect(box().churros).toEqual({ classic: 1 });
    box().removeChurro("classic");
    expect(box().churros).toEqual({});
  });
  it("does not count sauces or ice cream against the box size", () => {
    addChurros(6);
    box().addExtra("topping-caramel");
    expect(box().extras).toEqual({ "topping-caramel": 1 });
    expect(churroCount(box())).toBe(6);
  });
  it("removes extras", () => {
    box().addExtra("cup");
    box().removeExtra("cup");
    expect(box().extras).toEqual({});
  });
  it("can grow to a bigger box", () => {
    expect(box().setSize(12)).toBe(true);
    addChurros(10);
    expect(churroCount(box())).toBe(10);
  });
  it("will not shrink below what is already in the box", () => {
    box().setSize(12);
    addChurros(8);
    expect(box().setSize(6)).toBe(false);
    expect(box().size).toBe(12);
  });
});
