import { describe, expect, test } from "vitest";
import { fade } from "./transitions";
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

const a: LedAnimGeneratorComponent = () => OFF;
const b: LedAnimGeneratorComponent = () => ON;

describe("fade", () => {
  test("returns the first component at t <= 0", () => {
    expect(fade(a, b)(0, 0, config({ t: 0 }))).toBe(OFF);
    expect(fade(a, b)(0, 0, config({ t: -1 }))).toBe(OFF);
  });

  test("returns the second component at t >= 1", () => {
    expect(fade(a, b)(0, 0, config({ t: 1 }))).toBe(ON);
    expect(fade(a, b)(0, 0, config({ t: 2 }))).toBe(ON);
  });

  test("interpolates between the components", () => {
    expect(fade(a, b)(0, 0, config({ t: 0.25 }))).toBeCloseTo(0.25);
    expect(fade(a, b)(0, 0, config({ t: 0.5 }))).toBeCloseTo(0.5);
    expect(fade(a, b)(0, 0, config({ t: 0.75 }))).toBeCloseTo(0.75);
  });

  test("passes the config through to both components", () => {
    const cfgOf: LedAnimGeneratorComponent = (_x, _y, cfg) => cfg.t;
    expect(fade(cfgOf, cfgOf)(0, 0, config({ t: 0.5 }))).toBeCloseTo(0.5);
  });
});
