import anim, { one, plasma } from "#lib/led-anim/index.js";
import type { LedAnimComponentConfig } from "#lib/led-anim/types.js";
import { ON } from "#lib/led-anim/utils.js";
import { describe, expect, test } from "vitest";

const config = (
  overrides: Partial<LedAnimComponentConfig> = {},
): LedAnimComponentConfig => ({
  width: 8,
  height: 8,
  time: 0,
  t: 0,
  i: 0,
  start: 0,
  ...overrides,
});

describe("led-anim index", () => {
  test("exports the composed animation as a generator component", () => {
    expect(anim).toBeTypeOf("function");
  });

  test("renders a value during the intro sequence", () => {
    expect(Number.isFinite(anim(0, 0, config({ t: 0.5 })))).toBe(true);
  });

  test("renders a value during the looping phase", () => {
    expect(Number.isFinite(anim(3, 3, config({ t: 10 })))).toBe(true);
  });

  test("re-exports the building blocks", () => {
    expect(one(0, 0, config())).toBe(ON);
    expect(Number.isFinite(plasma(1, 1, config()))).toBe(true);
  });
});
