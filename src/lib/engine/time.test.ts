import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import Time from "#lib/engine/time.js";
import { describe, expect, it, vi } from "vitest";

const createStubDriver = () => ({
  engineContext: undefined as unknown as EngineContext,
  isSupported: vi.fn(() => true),
  init: vi.fn(),
  viewport: vi.fn(),
  resize: vi.fn(),
  clear: vi.fn(),
  render: vi.fn(),
  run: vi.fn(),
  loop: vi.fn(),
});

describe("time", () => {
  it("static getters return 0 without an active engine", () => {
    expect(Engine.currentContext).toBeUndefined();
    expect(Time.time).toBe(0);
    expect(Time.timeDelta).toBe(0);
    expect(Time.frameCount).toBe(0);
  });

  it("static getters read from the active engine", () => {
    const engine = new Engine(createStubDriver());

    engine.context.time.time = 1234;
    engine.context.time.timeDelta = 16;
    engine.context.time.frameCount = 7;

    expect(Time.time).toBe(1234);
    expect(Time.timeDelta).toBe(16);
    expect(Time.frameCount).toBe(7);
  });

  it("static getters follow the activated engine", () => {
    const a = new Engine(createStubDriver());
    const b = new Engine(createStubDriver());

    a.context.time.time = 100;
    b.context.time.time = 200;

    expect(Time.time).toBe(200);

    a.activate();
    expect(Time.time).toBe(100);
  });

  it("instance fields start at zero", () => {
    const time = new Time();
    expect(time.time).toBe(0);
    expect(time.timeDelta).toBe(0);
    expect(time.frameCount).toBe(0);
  });
});
