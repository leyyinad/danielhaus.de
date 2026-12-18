import Clip from "#lib/timeline/clip.js";
import { describe, expect, it } from "vitest";

describe("clip", () => {
  it("swaps an inverted range", () => {
    const clip = new Clip(5, 2, {});

    expect(clip.start).toBe(2);
    expect(clip.end).toBe(5);
  });

  it("has a minimum length", () => {
    expect(new Clip(2, 2, {}).length).toBe(1e-10);
    expect(new Clip(0, 10, {}).length).toBe(10);
  });

  it("returns stateBegin when no end state exists", () => {
    const state = { x: 1 };
    const clip = new Clip(0, 2, state);

    expect(clip.state(1)).toBe(state);
  });

  it("interpolates between states", () => {
    const clip = new Clip(0, 2, { x: 0 }, { x: 10 });

    expect(clip.state(0)).toEqual({ x: 0 });
    expect(clip.state(1)).toEqual({ x: 5 });
    expect(clip.state(2)).toEqual({ x: 10 });
    // outside the range the endpoints clamp
    expect(clip.state(-1)).toEqual({ x: 0 });
    expect(clip.state(3)).toEqual({ x: 10 });
  });

  it("returns the endpoint states by reference at the boundaries", () => {
    const a = { x: 0 };
    const b = { x: 10 };
    const clip = new Clip(0, 2, a, b);

    expect(clip.interpolate(a, b, -1)).toBe(a);
    expect(clip.interpolate(a, b, 0)).toBe(a);
    expect(clip.interpolate(a, b, 1)).toBe(b);
    expect(clip.interpolate(a, b, 2)).toBe(b);
  });

  it("derives booleans from the interpolated value", () => {
    // 0 * 0.5 + 1 * 0.5 = 0.5 != 0 -> true
    expect(
      new Clip(0, 2, { b: false }, { b: true }).interpolate(
        { b: false },
        { b: true },
        0.5,
      ),
    ).toEqual({
      b: true,
    });

    // 1 * 0.5 + -1 * 0.5 = 0 -> false
    expect(
      new Clip(0, 2, { b: true }, { b: -1 }).interpolate(
        { b: true },
        { b: -1 },
        0.5,
      ),
    ).toEqual({
      b: false,
    });
  });

  it("stops interpolating at the first unchanged key", () => {
    const clip = new Clip(0, 2, { x: 1, y: 5 }, { x: 1, y: 100 });

    // x is unchanged, so the loop breaks and y keeps its spread value
    expect(clip.interpolate({ x: 1, y: 5 }, { x: 1, y: 100 }, 0.5)).toEqual({
      x: 1,
      y: 5,
    });
  });

  it("interpolates all keys when they differ", () => {
    const clip = new Clip(0, 2, { x: 0, y: 10 }, { x: 10, y: 20 });

    expect(clip.interpolate({ x: 0, y: 10 }, { x: 10, y: 20 }, 0.5)).toEqual({
      x: 5,
      y: 15,
    });
  });
});
