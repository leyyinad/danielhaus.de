import { describe, expect, test } from "vitest";
import {
  delay,
  dim,
  fadeIn,
  fadeOut,
  reverb,
  rotate,
  scale,
  speed,
  time,
  translate,
  vignette,
} from "./modifiers";
import type {
  LedAnimComponentConfig,
  LedAnimGeneratorComponent,
} from "./types";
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

const on: LedAnimGeneratorComponent = () => ON;
const positionGen: LedAnimGeneratorComponent = (x, y) => x * 100 + y;
const recorder =
  (seen: number[]): LedAnimGeneratorComponent =>
  (_x, _y, cfg) => {
    seen.push(cfg.t);
    return OFF;
  };

describe("modifiers", () => {
  test("speed scales t", () => {
    const seen: number[] = [];
    speed(recorder(seen), 2)(0, 0, config({ t: 3 }));
    expect(seen[0]).toBe(6);
  });

  test("delay shifts t backwards", () => {
    const seen: number[] = [];
    delay(recorder(seen), 2)(0, 0, config({ t: 5 }));
    expect(seen[0]).toBe(3);
  });

  test("delay defaults to 1", () => {
    const seen: number[] = [];
    delay(recorder(seen))(0, 0, config({ t: 5 }));
    expect(seen[0]).toBe(4);
  });

  test("dim scales the component output", () => {
    expect(dim(on)(0, 0, config())).toBe(0.5);
    expect(dim(on, 0.25)(0, 0, config())).toBe(0.25);
  });

  describe("fadeIn", () => {
    test("fades in over the duration", () => {
      expect(fadeIn(on)(0, 0, config({ t: 0 }))).toBe(0);
      expect(fadeIn(on)(0, 0, config({ t: 0.5 }))).toBe(0.5);
      expect(fadeIn(on, 2)(0, 0, config({ t: 1 }))).toBe(0.5);
    });

    test("is unmodified after the duration", () => {
      expect(fadeIn(on)(0, 0, config({ t: 2 }))).toBe(ON);
    });
  });

  describe("fadeOut", () => {
    test("fades out over the duration", () => {
      expect(fadeOut(on)(0, 0, config({ t: 0 }))).toBe(1);
      expect(fadeOut(on)(0, 0, config({ t: 0.5 }))).toBe(0.5);
    });

    test("is unmodified after the duration", () => {
      expect(fadeOut(on, 2)(0, 0, config({ t: 3 }))).toBe(ON);
    });
  });

  describe("reverb", () => {
    test("sums delayed copies of the component", () => {
      // size 7, mix 0.5 -> d = 0.5/7; copies at i=1..6 with weight d*i
      // one() always returns 1, so the sum is d * (1+2+3+4+5+6) = 1.5
      expect(reverb(on)(0, 0, config())).toBeCloseTo(1.5);
    });

    test("respects a custom config", () => {
      // size 2, mix 1 -> d = 0.5; only i=1 passes the f > 0.01 filter -> 0.5
      expect(reverb(on, { size: 2, mix: 1 })(0, 0, config())).toBeCloseTo(0.5);
    });
  });

  describe("translate", () => {
    test("offsets x and y", () => {
      expect(translate(positionGen, { x: 1, y: 2 })(3, 4, config())).toBe(
        2 * 100 + 2,
      );
    });

    test("wraps around with rotate", () => {
      // x = (3 - 5) % 8 = -2, y = (4 - 1) % 8 = 3
      expect(
        translate(positionGen, { x: 5, y: 1, rotate: true })(3, 4, config()),
      ).toBe(-2 * 100 + 3);
    });

    test("rounds the translated coordinates", () => {
      expect(translate(positionGen, { x: 0.4 })(3, 4, config())).toBe(
        3 * 100 + 4,
      );
    });

    test("animates x and y", () => {
      expect(
        translate(positionGen, { x: (t: number) => t })(3, 4, config({ t: 2 })),
      ).toBe(1 * 100 + 4);
    });
  });

  describe("scale", () => {
    test("scales around the center by default", () => {
      // cx = width/2 = 4, cy = height/2 = 4, sx = sy = 2
      // (6 - 4) / 2 + 4 = 5, (2 - 4) / 2 + 4 = 3
      expect(scale(positionGen, { sx: 2 })(6, 2, config())).toBe(5 * 100 + 3);
    });

    test("supports separate sx and sy", () => {
      // (2 - 4) / 4 + 4 = 3.5, rounded -> 4
      expect(scale(positionGen, { sx: 2, sy: 4 })(6, 2, config())).toBe(
        5 * 100 + 4,
      );
    });

    test("supports a custom center", () => {
      expect(scale(positionGen, { sx: 2, cx: 0, cy: 0 })(4, 2, config())).toBe(
        2 * 100 + 1,
      );
    });
  });

  describe("rotate", () => {
    test("rotates around the given center", () => {
      // 90 degrees around (4, 4): (5, 4) -> (4, 5)
      const g = rotate(positionGen, { radians: Math.PI / 2, cx: 4, cy: 4 });
      expect(g(5, 4, config())).toBe(4 * 100 + 5);
      expect(g(4, 4, config())).toBe(4 * 100 + 4);
    });

    test("defaults to no rotation", () => {
      expect(
        rotate(positionGen, { radians: 0, cx: 4, cy: 4 })(5, 6, config()),
      ).toBe(5 * 100 + 6);
    });
  });

  test("time offsets t", () => {
    const seen: number[] = [];
    time(recorder(seen), 5)(0, 0, config({ t: 2 }));
    expect(seen[0]).toBe(7);
  });

  describe("vignette", () => {
    test("dims the borders and leaves the center untouched", () => {
      // default size = 1/8, width = height = 8 -> border of 1 px
      expect(vignette(on)(4, 4, config())).toBe(ON);
      expect(vignette(on)(0, 4, config())).toBe(0);
      expect(vignette(on)(7, 4, config())).toBe(0);
      expect(vignette(on)(4, 0, config())).toBe(0);
      expect(vignette(on)(4, 7, config())).toBe(0);
    });

    test("scales with a custom size", () => {
      // size = 0.25 -> cx = 2; (1, 4): dx = 0.125 < 0.25 -> v = 1 / 2
      expect(vignette(on, { size: 0.25 })(1, 4, config())).toBe(0.5);
    });

    test("animates the size", () => {
      // size = 0.125 * 2 = 0.25 -> cx = 2; (1, 4): dx = 0.125 < 0.25 -> v = 1 / 2
      expect(
        vignette(on, { size: (t: number) => 0.125 * t })(
          1,
          4,
          config({ t: 2 }),
        ),
      ).toBe(0.5);
    });
  });
});
