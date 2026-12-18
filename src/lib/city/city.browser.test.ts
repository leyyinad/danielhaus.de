import City from "#lib/city/index.js";
import CubeRootScript from "#lib/city/scripts/cube-root-script.js";
import Camera from "#lib/engine/components/camera/camera.js";
import { describe, expect, it } from "vitest";

const createCanvas = () => {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", {
    value: 320,
    configurable: true,
  });
  Object.defineProperty(canvas, "clientHeight", {
    value: 200,
    configurable: true,
  });

  return canvas;
};

describe("City (supported canvas)", () => {
  it("creates and initializes the engine", () => {
    const city = new City(createCanvas());

    expect(city.engine).not.toBeUndefined();
    expect(city.engine!.scene).not.toBeUndefined();
  });

  it("builds the camera and cube root hierarchy", () => {
    const city = new City(createCanvas());
    const roots = city.engine!.scene!.getRootObjects();

    expect(roots.map((o) => o.name)).toEqual(["Camera", "CubeRoot"]);
    expect(roots[0].getComponent(Camera)).not.toBeUndefined();
    expect(roots[1].getComponent(CubeRootScript)).not.toBeUndefined();
    expect(roots[1].children.length).toBeGreaterThan(0);
  });

  it("resizes the canvas during init", () => {
    const canvas = createCanvas();

    new City(canvas);

    expect(canvas.width).toBe(320 * window.devicePixelRatio);
    expect(canvas.height).toBe(200 * window.devicePixelRatio);
  });
});
