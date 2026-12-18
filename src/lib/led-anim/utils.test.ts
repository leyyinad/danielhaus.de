import { describe, expect, test } from "vitest";
import type { LedAnimComponentConfig } from "./types";
import { OFF, ON, animate, toggle } from "./utils";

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

describe("utils", () => {
  test("ON / OFF constants", () => {
    expect(ON).toBe(1.0);
    expect(OFF).toBe(0.0);
  });

  test("toggle inverts state", () => {
    expect(toggle(ON)).toBe(OFF);
    expect(toggle(OFF)).toBe(ON);
  });

  describe("animate", () => {
    test("returns defaults merged with config", () => {
      const result = animate({ a: 1, b: 2 }, { b: 5 }, config(), ["a", "b"]);
      expect(result).toEqual({ a: 1, b: 5 });
    });

    test("works without config", () => {
      const result = animate({ a: 1 }, undefined, config(), ["a"]);
      expect(result).toEqual({ a: 1 });
    });

    test("evaluates function values with component config", () => {
      const result = animate(
        { a: 1, b: 0 },
        { b: (t: number) => t * 3 },
        config({ t: 2 }),
        ["a", "b"],
      );
      expect(result.a).toBe(1);
      expect(result.b).toBe(6);
    });

    test("passes full config to function values", () => {
      const result = animate(
        { a: 0 },
        { a: (_t: number, cfg: { width: number }) => cfg.width * 2 },
        config({ width: 4 }),
        ["a"],
      );
      expect(result.a).toBe(8);
    });

    test("does not evaluate functions of non animatable keys", () => {
      const result = animate({ a: 1, b: () => 99 }, undefined, config(), ["a"]);
      expect(result.a).toBe(1);
    });
  });
});
