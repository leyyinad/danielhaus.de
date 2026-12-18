import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import BaseObject from "#lib/engine/object.js";
import Scene from "#lib/engine/scene/scene.js";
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

describe("scene", () => {
  it("defaults its name to Scene", () => {
    expect(new Scene().name).toBe("Scene");
  });

  it("accepts a custom name", () => {
    expect(new Scene("Foo").name).toBe("Foo");
  });

  it("returns no root objects without an active engine", () => {
    expect(new Scene().getRootObjects()).toEqual([]);
  });

  it("getRootObjects returns parentless objects of its own scene", () => {
    new Engine(createStubDriver());

    const scene = new Scene("Main");
    const other = new Scene("Other");

    const root = new BaseObject();
    root.name = "root";
    root.scene = scene;

    const child = new BaseObject();
    child.name = "child";
    child.scene = scene;
    child.transform.parent = root.transform;

    const foreignRoot = new BaseObject();
    foreignRoot.name = "foreignRoot";
    foreignRoot.scene = other;

    expect(scene.getRootObjects().map((o) => o.name)).toEqual(["root"]);
    expect(other.getRootObjects().map((o) => o.name)).toEqual(["foreignRoot"]);
  });
});
