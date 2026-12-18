import { describe, expect, test } from "vitest";
import { compose } from "./composers";
import { dim, speed } from "./modifiers";
import type {
  LedAnimComponentConfig,
  LedAnimGeneratorComponent,
} from "./types";
import { ON } from "./utils";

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
const tGen: LedAnimGeneratorComponent = (_x, _y, cfg) => cfg.t;

describe("compose", () => {
  test("composes a modifier into a generator", () => {
    // dim applied to speed(x2) applied to on -> 0.5 * 1 = 0.5
    const modifier = compose(
      (g: LedAnimGeneratorComponent) => speed(g, 2),
      (g: LedAnimGeneratorComponent) => dim(g, 0.5),
    );
    expect(modifier(on)(0, 0, config({ t: 3 }))).toBe(0.5);
  });

  test("composes two modifiers into one pipeline", () => {
    // compose(a, b)(gen) = a(b(gen)); a = speed x2, b = time +1
    const composed = compose(
      (g: LedAnimGeneratorComponent) => speed(g, 2),
      (g: LedAnimGeneratorComponent) =>
        (x: number, y: number, cfg: LedAnimComponentConfig) =>
          g(x, y, { ...cfg, t: cfg.t + 1 }),
    );
    // composed(tGen) = speed(time+1(tGen)): speed doubles the incoming t, then +1 -> 2t + 1
    expect(composed(tGen)(0, 0, config({ t: 1 }))).toBe(3);
  });
});
