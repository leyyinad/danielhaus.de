import CameraScript from "#lib/city/scripts/camera-script.js";
import CubeRootScript from "#lib/city/scripts/cube-root-script.js";
import CubeScript from "#lib/city/scripts/cube-script.js";
import MeshRenderer from "#lib/engine/components/renderer/mesh-renderer.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import { Camera } from "#lib/engine/index.js";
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

describe("camera script", () => {
  let engine: Engine;

  beforeEach(() => {
    engine = new Engine(createStubDriver());
  });

  it("moves the camera to its z offset on start", () => {
    const obj = new BaseObject();
    obj.transform.position = [1, 2, 3];

    const script = new CameraScript();
    obj.addComponent(script);

    script.start();

    expect(Array.from(obj.transform.position)).toEqual([1, 2, -12]);
  });

  it("records the offset on the first update", () => {
    engine.context.time.time = 1000;

    const script = new CameraScript();
    new BaseObject().addComponent(script);

    script.update();

    expect(script.offset).toBe(1000);
    expect(script.transform.position[2]).toBe(0);
  });

  it("drifts the camera forward over time", () => {
    const script = new CameraScript();
    new BaseObject().addComponent(script);

    engine.context.time.time = 1000;
    script.update(); // sets offset

    engine.context.time.time = 2000;
    script.update(); // t = 1 -> z = -12 + 0.5

    expect(script.transform.position[2]).toBeCloseTo(-11.5);
  });
});

describe("cube script", () => {
  let engine: Engine;

  beforeEach(() => {
    engine = new Engine(createStubDriver());
  });

  it("is disabled by default", () => {
    expect(new CubeScript().enabled).toBe(false);
  });

  it("records the offset on the first update", () => {
    engine.context.time.time = 100;

    const script = new CubeScript();
    new BaseObject().addComponent(script);

    script.update();

    expect(script.offset).toBe(100);
  });

  it("recycles the cube once it passes the camera", () => {
    // t = 30 -> camPos = 3 -> cube z (0) > -3 -> translate by -16
    engine.context.time.time = 30100;

    const obj = new BaseObject();
    obj.transform.position = [1, 0, 0];

    const script = new CubeScript();
    script.offset = 100;
    obj.addComponent(script);

    script.update();

    expect(obj.transform.position[2]).toBe(-16);
  });

  it("keeps cubes that are still ahead of the camera", () => {
    // t = 2 -> camPos = -11 -> cube z (0) > 11 is false
    engine.context.time.time = 2100;

    const obj = new BaseObject();
    obj.transform.position = [1, 0, 0];

    const script = new CubeScript();
    script.offset = 100;
    obj.addComponent(script);

    script.update();

    expect(obj.transform.position[2]).toBe(0);
  });
});

describe("cube root script", () => {
  let engine: Engine;

  const setup = () => {
    const camObj = new BaseObject();
    const camera = new Camera();
    camObj.addComponent(camera);
    const cameraScript = new CameraScript();
    camObj.addComponent(cameraScript);

    const rootObj = new BaseObject();
    const rootScript = new CubeRootScript();
    rootObj.addComponent(rootScript);

    const makeCube = (z: number) => {
      const cube = new BaseObject();
      cube.transform.parent = rootObj.transform;
      cube.transform.position = [0, 0, z];

      const renderer = new MeshRenderer();
      renderer.enabled = false;
      cube.addComponent(renderer);

      const cubeScript = new CubeScript();
      cube.addComponent(cubeScript);

      return { cube, renderer, cubeScript };
    };

    return { cameraScript, rootScript, makeCube };
  };

  beforeEach(() => {
    engine = new Engine(createStubDriver());
  });

  it("initializes with the current time", () => {
    engine.context.time.time = 50;

    const { rootScript } = setup();
    rootScript.update();

    expect(rootScript.prevStepTime).toBe(50);
  });

  it("skips steps shorter than 5 ms", () => {
    engine.context.time.time = 50;

    const { rootScript, makeCube } = setup();
    const { renderer } = makeCube(1);

    rootScript.update();

    engine.context.time.time = 53;
    rootScript.update();

    expect(rootScript.prevStepTime).toBe(50);
    expect(renderer.enabled).toBe(false);
  });

  it("enables the furthest invisible renderer first", () => {
    engine.context.time.time = 50;

    const { rootScript, makeCube } = setup();
    const near = makeCube(1);
    const far = makeCube(5);

    rootScript.update();

    engine.context.time.time = 56;
    rootScript.update();

    expect(rootScript.prevStepTime).toBe(56);
    expect(far.renderer.enabled).toBe(true);
    expect(near.renderer.enabled).toBe(false);
  });

  it("activates all scripts when the last renderer appears", () => {
    engine.context.time.time = 50;

    const { rootScript, cameraScript, makeCube } = setup();
    const near = makeCube(1);
    const far = makeCube(5);

    rootScript.update();

    engine.context.time.time = 56;
    rootScript.update(); // two invisible -> only the furthest one is enabled

    engine.context.time.time = 62;
    rootScript.update(); // one invisible -> everything activates

    expect(near.renderer.enabled).toBe(true);
    expect(near.cubeScript.enabled).toBe(true);
    expect(far.cubeScript.enabled).toBe(true);
    expect(cameraScript.enabled).toBe(true);
    expect(rootScript.enabled).toBe(false);
  });
});
