import Behaviour from "#lib/engine/components/behaviour.js";
import Component from "#lib/engine/components/component.js";
import MeshFilter from "#lib/engine/components/mesh/mesh-filter.js";
import ScriptBehaviour from "#lib/engine/components/script-behaviour.js";
import Transform from "#lib/engine/components/transform.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import BaseObject from "#lib/engine/object.js";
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

describe("component", () => {
  beforeEach(() => {
    new Engine(createStubDriver());
  });

  it("delegates transform, tags and getComponent to the base object", () => {
    const object = new BaseObject();
    const component = new Component();
    object.addComponent(component);

    expect(component.baseObject).toBe(object);
    expect(component.transform).toBe(object.transform);
    expect(component.tags).toBe(object.tags);
    expect(component.getComponent(Transform)).toBe(object.transform);
    expect(component.getComponent(MeshFilter)).toBeUndefined();
  });
});

describe("behaviour", () => {
  it("is enabled and not started by default", () => {
    const behaviour = new Behaviour();

    expect(behaviour).toBeInstanceOf(Component);
    expect(behaviour.enabled).toBe(true);
    expect(behaviour._started).toBe(false);
  });

  it("can be enabled and disabled", () => {
    const behaviour = new Behaviour();

    behaviour.disable();
    expect(behaviour.enabled).toBe(false);

    behaviour.enable();
    expect(behaviour.enabled).toBe(true);
  });
});

describe("script-behaviour", () => {
  it("has empty start and update hooks", () => {
    const script = new ScriptBehaviour();

    expect(script).toBeInstanceOf(Behaviour);
    expect(script.start()).toBeUndefined();
    expect(script.update()).toBeUndefined();
  });
});
