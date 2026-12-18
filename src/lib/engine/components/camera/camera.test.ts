import Camera from "#lib/engine/components/camera/camera.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import { mat4 } from "gl-matrix";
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

describe("camera", () => {
  it("main is undefined and use() is a no-op without an active engine", () => {
    expect(Camera.main).toBeUndefined();

    const cam = new Camera();
    expect(() => cam.use()).not.toThrow();
    expect(Camera.main).toBeUndefined();
  });

  it("the first camera becomes main automatically", () => {
    const engine = new Engine(createStubDriver());
    const cam = new Camera();

    expect(engine.context.camera).toBe(cam);
    expect(Camera.main).toBe(cam);
  });

  it("later cameras only become main when used", () => {
    new Engine(createStubDriver());

    const first = new Camera();
    const second = new Camera();

    expect(Camera.main).toBe(first);

    second.use();
    expect(Camera.main).toBe(second);
  });

  it("projection is a perspective matrix of its parameters", () => {
    new Engine(createStubDriver());
    const cam = new Camera();

    const expected = mat4.create();
    mat4.perspective(expected, (45 * Math.PI) / 180, 1.0, 0.1, 100.0);
    expect(mat4.equals(cam.projection, expected)).toBe(true);

    cam.fieldOfView = Math.PI / 3;
    cam.aspect = 2;
    cam.zNear = 1;
    cam.zFar = 50;

    mat4.perspective(expected, Math.PI / 3, 2, 1, 50);
    expect(mat4.equals(cam.projection, expected)).toBe(true);
  });

  it("projection recomputes on every access", () => {
    new Engine(createStubDriver());
    const cam = new Camera();

    const before = Array.from(cam.projection);
    cam.aspect = 4;
    const after = Array.from(cam.projection);

    expect(before).not.toEqual(after);
  });
});
