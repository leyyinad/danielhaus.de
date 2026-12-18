import Camera from "#lib/engine/components/camera/camera.js";
import ScriptBehaviour from "#lib/engine/components/script-behaviour.js";
import Transform from "#lib/engine/components/transform.js";
import Engine from "#lib/engine/engine.js";
import BaseObject from "#lib/engine/object.js";
import { beforeEach, describe, expect, it } from "vitest";

class Widget extends BaseObject {}

describe("object", () => {
  let engine: Engine;

  beforeEach(() => {
    engine = new Engine({
      engineContext: undefined!,
      isSupported: () => true,
      init: () => {},
      viewport: () => {},
      resize: () => {},
      clear: () => {},
      render: () => {},
      run: () => {},
      loop: () => {},
    });
  });

  it("throws without an active engine", () => {
    Engine.currentContext = undefined;
    expect(() => new BaseObject()).toThrow("No active engine.");
  });

  it("initializes with a transform and registers itself in the context", () => {
    const obj = new BaseObject();

    expect(obj.name).toBe("BaseObject");
    expect(obj.transform).toBeInstanceOf(Transform);
    expect(obj.components).toEqual([obj.transform]);
    expect(obj.tags).toEqual([]);
    expect(obj.active).toBe(true);
    expect(obj.scene).toBeUndefined();
    expect(engine.context.objects).toContain(obj);
  });

  it("uses the constructor name", () => {
    const widget = new Widget();
    expect(widget.name).toBe("Widget");
  });

  it("finds children by parent transform", () => {
    const parent = new BaseObject();
    parent.name = "parent";
    const child = new BaseObject();
    child.name = "child";
    child.transform.parent = parent.transform;

    expect(parent.children).toEqual([child]);
    expect(child.children).toEqual([]);
  });

  it("finds objects by name", () => {
    const obj = new BaseObject();
    obj.name = "searchable";

    expect(BaseObject.find("searchable")).toBe(obj);
    expect(BaseObject.find("missing")).toBeUndefined();
  });

  it("adds components and links them back to the object", () => {
    const obj = new BaseObject();
    const behaviour = new ScriptBehaviour();

    obj.addComponent(behaviour);
    expect(behaviour.baseObject).toBe(obj);
    expect(obj.components).toContain(behaviour);

    const second = new ScriptBehaviour();
    obj.addComponents(second);
    expect(obj.components).toHaveLength(3);
  });

  it("gets components by type", () => {
    const obj = new BaseObject();
    const behaviour = new ScriptBehaviour();
    obj.addComponent(behaviour);

    expect(obj.getComponent(Transform)).toBe(obj.transform);
    expect(obj.getComponent(ScriptBehaviour)).toBe(behaviour);
    expect(obj.getComponent(Camera)).toBeUndefined();
    expect(obj.getComponents(ScriptBehaviour)).toEqual([behaviour]);
  });

  it("gets components in children recursively", () => {
    const parent = new BaseObject();
    const child = new BaseObject();
    const grandChild = new BaseObject();

    child.transform.parent = parent.transform;
    grandChild.transform.parent = child.transform;

    const parentScript = new ScriptBehaviour();
    const childScript = new ScriptBehaviour();
    parent.addComponent(parentScript);
    child.addComponent(childScript);

    expect(parent.getComponentsInChildren(ScriptBehaviour)).toEqual([
      parentScript,
      childScript,
    ]);
    expect(child.getComponentsInChildren(ScriptBehaviour)).toEqual([
      childScript,
    ]);
  });
});
