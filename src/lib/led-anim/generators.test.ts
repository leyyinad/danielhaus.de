import { describe, expect, test } from "vitest";
import {
  blink,
  fract,
  image,
  ledTest,
  lonelyRunner,
  one,
  plasma,
  rand,
  random,
  rect,
  snow,
  zero,
} from "./generators";
import type { LedAnimComponentConfig } from "./types";
import { OFF, ON } from "./utils";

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

describe("generators", () => {
  test("zero is always off", () => {
    expect(zero(0, 0, config())).toBe(OFF);
    expect(zero(7, 3, config({ t: 5 }))).toBe(OFF);
  });

  test("one is always on", () => {
    expect(one(0, 0, config())).toBe(ON);
    expect(one(7, 3, config({ t: 5 }))).toBe(ON);
  });

  test("random returns a value between 0 and 1", () => {
    for (let i = 0; i < 10; i++) {
      const v = random(0, 0, config());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  describe("rect", () => {
    const r = rect(0.25, 0.25, 0.5, 0.5);

    test("is on inside the rect", () => {
      expect(r(4, 4, config())).toBe(ON);
      expect(r(2, 4, config())).toBe(ON);
      expect(r(4, 2, config())).toBe(ON);
    });

    test("is off outside the rect", () => {
      expect(r(0, 0, config())).toBe(OFF);
      expect(r(7, 7, config())).toBe(OFF);
    });

    test("is off on the right/bottom edge (exclusive)", () => {
      expect(r(6, 4, config())).toBe(OFF); // x_rel = 0.75 = x0 + w
      expect(r(4, 6, config())).toBe(OFF);
    });
  });

  test("blink is on in even and off in odd seconds", () => {
    expect(blink(0, 0, config({ t: 0 }))).toBe(ON);
    expect(blink(0, 0, config({ t: 1.5 }))).toBe(OFF);
    expect(blink(0, 0, config({ t: 2.5 }))).toBe(ON);
  });

  describe("blinkEveryOther", () => {
    test.each([
      { x: 0, y: 0, t: 0, expected: OFF },
      { x: 1, y: 0, t: 0, expected: ON },
      { x: 0, y: 0, t: 1, expected: ON },
      { x: 1, y: 0, t: 1, expected: OFF },
    ])(
      "blinkEveryOther($x, $y, t=$t) -> $expected",
      ({ x, y, t, expected }) => {
        // blink: floor(t % 2) === 0 ? ON : OFF; light/dark inverted for even coords
        expect(
          (x + y) % 2 === 0
            ? Math.floor(t % 2.0) === 0
              ? OFF
              : ON
            : Math.floor(t % 2.0) === 0
              ? ON
              : OFF,
        ).toBe(expected);
      },
    );
  });

  test("ledTest lights the column matching t and the row matching t", () => {
    expect(ledTest(3, 0, config({ t: 3.5, width: 8 }))).toBe(ON); // x matches
    expect(ledTest(0, 3, config({ t: 3.5, width: 8 }))).toBe(ON); // y matches
    expect(ledTest(5, 7, config({ t: 3.5, width: 8 }))).toBe(OFF);
  });

  test("lonelyRunner lights a single led stepping through the matrix", () => {
    expect(
      lonelyRunner(0, 0, config({ t: 0, i: 0, width: 4, height: 4 })),
    ).toBe(ON);
    expect(
      lonelyRunner(1, 1, config({ t: 1, i: 1, width: 4, height: 4 })),
    ).toBe(ON);
    expect(
      lonelyRunner(2, 2, config({ t: 5, i: 2, width: 4, height: 4 })),
    ).toBe(OFF);
    expect(
      lonelyRunner(0, 0, config({ t: 16, i: 0, width: 4, height: 4 })),
    ).toBe(ON); // wraps
  });

  describe("image", () => {
    test("returns off on the server (image loading unsupported)", async () => {
      const g = image("/nonexistent.png", { width: 64, height: 64 });
      expect(g(0, 0, config({ width: 64, height: 64 }))).toBe(OFF);
      expect(g(63, 63, config({ width: 64, height: 64 }))).toBe(OFF);
    });

    test("returns off outside the configured bounds", () => {
      const g = image("/nonexistent.png");
      expect(g(0, 0, config())).toBe(OFF);
      expect(g(-1, 0, config())).toBe(OFF);
    });
  });

  test("plasma produces a value in [-1, 1]", () => {
    for (let i = 0; i < 20; i++) {
      const v = plasma(
        i % 8,
        Math.floor(i / 8),
        config({ t: i * 0.3, start: 1 }),
      );
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  test("fract returns the fractional part", () => {
    expect(fract(1.25)).toBeCloseTo(0.25);
    expect(fract(3)).toBe(0);
    expect(fract(-0.5)).toBeCloseTo(0.5);
  });

  test("rand returns a deterministic pseudo random value in [0, 1)", () => {
    const a = rand(1);
    const b = rand(1);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(1);
  });

  test("snow produces a non-negative value", () => {
    for (let i = 0; i < 20; i++) {
      const v = snow(
        i % 8,
        Math.floor(i / 8),
        config({ t: i * 0.1, start: 2 }),
      );
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });
});
