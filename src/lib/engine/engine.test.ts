import ScriptBehaviour from "#lib/engine/components/script-behaviour.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import BaseObject from "#lib/engine/object.js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type Camera from "./components/camera/camera";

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

class CountingScript extends ScriptBehaviour {
  startCount = 0;
  updateCount = 0;

  override start() {
    this.startCount++;
  }

  override update() {
    this.updateCount++;
  }
}

class SelfDisableScript extends ScriptBehaviour {
  updateCount = 0;

  override start() {
    this.disable();
  }

  override update() {
    this.updateCount++;
  }
}

describe("engine", () => {
  let driver: ReturnType<typeof createStubDriver>;
  let engine: Engine;

  beforeEach(() => {
    driver = createStubDriver();
    engine = new Engine(driver);
  });

  it("creates a context, hands it to the driver and activates it", () => {
    expect(Engine.currentContext).toBe(engine.context);
    expect(driver.engineContext).toBe(engine.context);
    expect(engine.context.engine).toBe(engine);
    expect(engine.running).toBe(false);
    expect(engine.throttle).toBe(0);
  });

  it("init delegates to the render driver", () => {
    engine.init();
    expect(driver.init).toHaveBeenCalledOnce();
  });

  it("resize delegates to the render driver", () => {
    engine.resize();
    expect(driver.resize).toHaveBeenCalledOnce();
  });

  it("viewport updates the camera aspect and delegates", () => {
    engine.context.camera = { aspect: 1 } as Camera;
    engine.viewport(0, 0, 800, 400);
    expect(engine.context.camera!.aspect).toBe(2);
    expect(driver.viewport).toHaveBeenCalledWith(0, 0, 800, 400);
  });

  it("viewport guards against zero height", () => {
    engine.context.camera = { aspect: 1 } as Camera;
    engine.viewport(0, 0, 800, 0);
    expect(engine.context.camera!.aspect).toBe(800);
  });

  it("tick advances the clock and renders", () => {
    engine.tick(100);

    expect(engine.context.time.time).toBe(100);
    expect(engine.context.time.timeDelta).toBe(100);
    expect(engine.context.time.frameCount).toBe(1);
    expect(driver.clear).toHaveBeenCalledOnce();
    expect(driver.render).toHaveBeenCalledOnce();
  });

  it("tick measures deltas between frames", () => {
    engine.tick(100);
    engine.tick(150);

    expect(engine.context.time.time).toBe(150);
    expect(engine.context.time.timeDelta).toBe(50);
    expect(engine.context.time.frameCount).toBe(2);
  });

  it("update runs start only once and update on every frame", () => {
    const obj = new BaseObject();
    const script = new CountingScript();
    obj.addComponent(script);

    engine.update(5);
    expect(script.startCount).toBe(1);
    expect(script.updateCount).toBe(1);

    engine.update(6);
    expect(script.startCount).toBe(1);
    expect(script.updateCount).toBe(2);
  });

  it("update skips disabled behaviours", () => {
    const obj = new BaseObject();
    const script = new CountingScript();
    script.disable();
    obj.addComponent(script);

    engine.update(5);
    expect(script.startCount).toBe(0);
    expect(script.updateCount).toBe(0);
  });

  it("update skips the update call when start disables the script", () => {
    const obj = new BaseObject();
    const script = new SelfDisableScript();
    obj.addComponent(script);

    engine.update(5);
    expect(script.enabled).toBe(false);
    expect(script.updateCount).toBe(0);
  });

  it("run starts the loop through the driver", () => {
    engine.run();
    expect(engine.running).toBe(true);
    expect(driver.run).toHaveBeenCalledOnce();

    const frame = driver.run.mock.calls[0][0] as (time: number) => void;
    frame(1000);
    expect(driver.loop).toHaveBeenCalledOnce();
    expect(engine.context.time.frameCount).toBe(1);

    const nextFrame = driver.loop.mock.calls[0][0] as (time: number) => void;
    nextFrame(2000);
    expect(driver.loop).toHaveBeenCalledTimes(2);
    expect(engine.context.time.frameCount).toBe(2);
  });

  it("stop prevents further loop scheduling", () => {
    engine.run();
    const frame = driver.run.mock.calls[0][0] as (time: number) => void;

    engine.stop();
    expect(engine.running).toBe(false);

    frame(1000);
    expect(engine.context.time.frameCount).toBe(1);
    expect(driver.loop).not.toHaveBeenCalled();
  });
});
