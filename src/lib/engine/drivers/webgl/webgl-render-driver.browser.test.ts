import wireframeMaterial from "#lib/city/materials/wireframe/material.js";
import Cube from "#lib/city/models/cube.js";
import Camera from "#lib/engine/components/camera/camera.js";
import MeshFilter from "#lib/engine/components/mesh/mesh-filter.js";
import Environment from "#lib/engine/components/renderer/environment.js";
import MeshRenderer from "#lib/engine/components/renderer/mesh-renderer.js";
import ShaderCompiler from "#lib/engine/drivers/webgl/shader-compiler.js";
import WebGLRenderDriver from "#lib/engine/drivers/webgl/webgl-render-driver.js";
import Engine from "#lib/engine/engine.js";
import { BufferType } from "#lib/engine/geom/mesh.js";
import { Scene } from "#lib/engine/index.js";
import BaseObject from "#lib/engine/object.js";
import { ShaderType } from "#lib/engine/renderer/shader.js";
import { afterEach, describe, expect, it, vi } from "vitest";

const setup = (width = 0, height = 0) => {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", {
    value: width,
    configurable: true,
  });
  Object.defineProperty(canvas, "clientHeight", {
    value: height,
    configurable: true,
  });

  const driver = new WebGLRenderDriver(canvas);
  const engine = new Engine(driver);

  const scene = new Scene();
  engine.scene = scene;

  const camObj = new BaseObject();
  camObj.scene = scene;
  camObj.addComponent(new Camera());
  camObj.addComponent(new Environment());

  return { canvas, driver, engine, scene, camObj };
};

const addCube = (scene: Scene, enabled = true) => {
  const obj = new BaseObject();
  obj.scene = scene;

  const renderer = new MeshRenderer();
  renderer.enabled = enabled;
  renderer.materials.push(wireframeMaterial);
  obj.addComponent(renderer);

  const mesh = new Cube();
  const meshFilter = new MeshFilter();
  meshFilter.mesh = mesh;
  obj.addComponent(meshFilter);

  return { obj, mesh };
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("WebGLRenderDriver", () => {
  it("is supported on a real canvas", () => {
    const driver = new WebGLRenderDriver(document.createElement("canvas"));

    expect(driver.isSupported()).toBe(true);
    expect(driver.context).not.toBeUndefined();
  });

  it("compiles shaders, creates buffers and resizes on init", () => {
    vi.stubGlobal("devicePixelRatio", 2);

    const { canvas, driver, engine, scene } = setup(320, 200);
    const { mesh } = addCube(scene);

    engine.init();

    const info = driver.shaders.get(wireframeMaterial.shader)!;
    expect(info.program).not.toBeUndefined();
    expect(info.attributes.get(BufferType.VERTEX)).toBeGreaterThanOrEqual(0);
    expect(info.uniforms.has("projection")).toBe(true);
    expect(info.uniforms.has("modelView")).toBe(true);

    expect(driver.buffers.get(mesh, BufferType.VERTEX)).not.toBeUndefined();
    expect(driver.buffers.get(mesh, BufferType.NORMAL)).not.toBeUndefined();
    expect(driver.buffers.get(mesh, BufferType.TRIANGLE)).not.toBeUndefined();

    expect(canvas.width).toBe(640);
    expect(canvas.height).toBe(400);
    expect(engine.context.camera!.aspect).toBeCloseTo(640 / 400);
  });

  it("maps mesh buffer types to GL buffer targets", () => {
    const { driver } = setup();

    expect(driver.bufferTarget(BufferType.TRIANGLE)).toBe(
      driver.gl.ELEMENT_ARRAY_BUFFER,
    );
    expect(driver.bufferTarget(BufferType.VERTEX)).toBe(driver.gl.ARRAY_BUFFER);
    expect(driver.bufferTarget(BufferType.NORMAL)).toBe(driver.gl.ARRAY_BUFFER);
  });

  it("forwards the viewport to the GL context", () => {
    const { driver } = setup();
    const spy = vi.spyOn(driver.gl, "viewport");

    driver.viewport(1, 2, 3, 4);

    expect(spy).toHaveBeenCalledWith(1, 2, 3, 4);
  });

  it("clears the canvas with the environment background color", () => {
    const { driver, camObj } = setup();
    camObj.getComponent(Environment)!.bgColor[0] = 1; // red

    driver.clear();

    const gl = driver.gl;
    const pixels = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    expect(Array.from(pixels)).toEqual([255, 0, 0, 255]);
  });

  it("draws the enabled cube hierarchy", () => {
    const { driver, engine, scene } = setup();
    const { mesh } = addCube(scene);

    engine.init();

    const spy = vi.spyOn(driver.gl, "drawElements");
    driver.render();

    expect(spy).toHaveBeenCalledWith(
      driver.gl.TRIANGLES,
      mesh.triangles!.length,
      driver.gl.UNSIGNED_SHORT,
      0,
    );
  });

  it("skips disabled renderers", () => {
    const { driver, engine, scene } = setup();
    addCube(scene, false);

    engine.init();

    const spy = vi.spyOn(driver.gl, "drawElements");
    driver.render();

    expect(spy).not.toHaveBeenCalled();
  });

  it("schedules the next frame via requestAnimationFrame", () => {
    const { driver } = setup();
    const raf = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(() => 0);
    const callback = () => {};

    driver.run(callback);

    expect(raf).toHaveBeenCalledWith(callback);
  });

  it("schedules frames directly when not throttled", () => {
    const { driver, engine } = setup();
    engine.throttle = 0;
    const raf = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(() => 0);
    const callback = () => {};

    driver.loop(callback);

    expect(raf).toHaveBeenCalledWith(callback);
  });

  it("throttles frames with setTimeout", () => {
    vi.useFakeTimers();

    const { driver, engine } = setup();
    engine.throttle = 100;
    const timeout = vi.spyOn(window, "setTimeout");
    const raf = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(() => 0);
    const callback = () => {};

    driver.loop(callback);

    expect(timeout).toHaveBeenCalledWith(expect.any(Function), 100);
    expect(raf).not.toHaveBeenCalled();
  });

  it("logs and rejects invalid shader sources", () => {
    const { driver } = setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const compiler = new ShaderCompiler(driver);

    expect(compiler.load(ShaderType.Vertex, "not glsl at all")).toBeUndefined();
    expect(error).toHaveBeenCalledOnce();
  });
});
