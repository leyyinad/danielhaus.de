import { describe, expect, test } from "vitest";
import {
  add,
  loop,
  mix,
  multiply,
  sequence,
  subtract,
  timeline,
} from "./operators";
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

const constGen =
  (v: number): LedAnimGeneratorComponent =>
  () =>
    v;
const recorder =
  (seen: LedAnimComponentConfig[]): LedAnimGeneratorComponent =>
  (_x, _y, cfg) => {
    seen.push(cfg);
    return OFF;
  };

describe("operators", () => {
  describe("add", () => {
    test("adds components until the value reaches on", () => {
      const g = add(constGen(0.5), constGen(0.5), constGen(0.5));
      expect(g(0, 0, config())).toBe(1.0); // stops at >= ON
    });

    test("stops early once on is reached", () => {
      const g = add(one, one, one);
      expect(g(0, 0, config())).toBe(1.0);
    });

    test("returns the sum below on", () => {
      const g = add(constGen(0.25), constGen(0.25));
      expect(g(0, 0, config())).toBeCloseTo(0.5);
    });
  });

  const one: LedAnimGeneratorComponent = () => ON;

  test("subtract", () => {
    const g = subtract(constGen(0.75), constGen(0.25));
    expect(g(0, 0, config())).toBeCloseTo(0.5);
  });

  test("multiply", () => {
    const g = multiply(constGen(0.5), constGen(0.25), constGen(2.0));
    expect(g(0, 0, config())).toBeCloseTo(0.25);
  });

  test("mix averages components", () => {
    const g = mix(constGen(0), constGen(1), constGen(0.5));
    expect(g(0, 0, config())).toBeCloseTo(0.5);
  });

  describe("sequence", () => {
    test("uses the first component within its duration", () => {
      const g = sequence([constGen(1), 2], [constGen(2), 2], [constGen(3)]);
      expect(g(0, 0, config({ t: 1 }))).toBe(1);
    });

    test("advances to the next component after the duration", () => {
      const g = sequence([constGen(1), 2], [constGen(2), 2], [constGen(3)]);
      expect(g(0, 0, config({ t: 3 }))).toBe(2);
    });

    test("last component without duration runs forever", () => {
      const g = sequence([constGen(1), 2], [constGen(2)]);
      expect(g(0, 0, config({ t: 100 }))).toBe(2);
    });

    test("passes adjusted t and start to the component", () => {
      const seen: LedAnimComponentConfig[] = [];
      const g = sequence([constGen(1), 2], [recorder(seen), 5]);
      g(0, 0, config({ t: 5, start: 10 }));
      expect(seen[0].t).toBe(3);
      expect(seen[0].start).toBe(12);
    });
  });

  describe("timeline", () => {
    test("is off outside all intervals", () => {
      const g = timeline([constGen(1), 0, 2]);
      expect(g(0, 0, config({ t: 5 }))).toBe(OFF);
    });

    test("shifts t relative to the interval start", () => {
      const g = timeline([(_x, _y, cfg) => cfg.t, 2, 4]);
      expect(g(0, 0, config({ t: 3 }))).toBe(1);
    });

    test("includes components at the interval boundaries", () => {
      const g = timeline([constGen(1), 2, 4]);
      expect(g(0, 0, config({ t: 2 }))).toBe(1);
      expect(g(0, 0, config({ t: 4 }))).toBe(1);
    });

    test("sums overlapping components", () => {
      const g = timeline([constGen(1), 0, 3], [constGen(1), 2, 4]);
      expect(g(0, 0, config({ t: 2.5 }))).toBe(2);
    });
  });

  test("loop wraps t by the duration", () => {
    const g = loop(((_x, _y, cfg) => cfg.t) as LedAnimGeneratorComponent, 4);
    expect(g(0, 0, config({ t: 5 }))).toBe(1);
    expect(g(0, 0, config({ t: 8 }))).toBe(0);
  });
});
