import MeshFilter from "#lib/engine/components/mesh/mesh-filter.js";
import Renderer from "#lib/engine/components/renderer/renderer.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import { createObject } from "#lib/engine/scene/scene-utils.js";
import Scene from "#lib/engine/scene/scene.js";
import { quat } from "gl-matrix";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

describe("scene-utils", () => {
  let scene: Scene;

  beforeEach(() => {
    new Engine(createStubDriver());
    scene = new Scene();
  });

  it("defaults the name and assigns the scene", () => {
    const obj = createObject({ scene, components: [] });
    expect(obj.name).toBe("Base Object");
    expect(obj.scene).toBe(scene);
  });

  it("ignores position, rotation and scale without components", () => {
    const obj = createObject({
      scene,
      components: [],
      position: [1, 2, 3],
      rotation: [0, 90, 0],
      scale: 2,
    });

    expect(Array.from(obj.transform.position)).toEqual([0, 0, 0]);
    expect(obj.transform.rotation).toEqual(quat.create());
    expect(Array.from(obj.transform.scale)).toEqual([1, 1, 1]);
  });

  it("creates tuple components with config", () => {
    const mesh = { name: "mesh" };
    const obj = createObject({
      scene,
      components: [[MeshFilter, { mesh }]],
    });

    const filter = obj.getComponent(MeshFilter);
    expect(filter).toBeInstanceOf(MeshFilter);
    expect(filter!.mesh).toBe(mesh);
  });

  it("applies config over defaults", () => {
    const obj = createObject({
      scene,
      components: [[Renderer, { enabled: false }]],
    });

    const renderer = obj.getComponent(Renderer);
    expect(renderer!.enabled).toBe(false);
  });

  it("applies position, rotation and scale with components", () => {
    const obj = createObject({
      scene,
      components: [MeshFilter],
      position: [1, 2, 3],
      rotation: [0, 90, 0],
      scale: [2, 2, 2],
    });

    expect(Array.from(obj.transform.position)).toEqual([1, 2, 3]);

    const q = quat.create();
    quat.fromEuler(q, 0, 90, 0);
    expect(obj.transform.rotation).toEqual(q);

    expect(Array.from(obj.transform.scale)).toEqual([2, 2, 2]);
  });

  it("expands a boxed number scale to all axes", () => {
    const obj = createObject({
      scene,
      components: [MeshFilter],
      scale: new Number(2) as unknown as number,
    });

    expect(Array.from(obj.transform.scale).map(Number)).toEqual([2, 2, 2]);
  });

  it("turns a primitive number scale into NaN", () => {
    const obj = createObject({
      scene,
      components: [MeshFilter],
      scale: 2,
    });

    expect(Array.from(obj.transform.scale).every(Number.isNaN)).toBe(true);
  });

  it("wires the parent transform", () => {
    const parent = createObject({
      scene,
      components: [MeshFilter],
      name: "parent",
    });
    const child = createObject({
      scene,
      components: [MeshFilter],
      name: "child",
      parent,
    });

    expect(child.transform.parent).toBe(parent.transform);
    expect(parent.children).toContain(child);
  });
});
