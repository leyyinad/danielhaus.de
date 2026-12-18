import cityGrid from "#lib/city/city-grid.js";
import City from "#lib/city/index.js";
import Cube from "#lib/city/models/cube.js";
import CameraScript from "#lib/city/scripts/camera-script.js";
import CubeRootScript from "#lib/city/scripts/cube-root-script.js";
import MeshFilter from "#lib/engine/components/mesh/mesh-filter.js";
import Environment from "#lib/engine/components/renderer/environment.js";
import Renderer from "#lib/engine/components/renderer/renderer.js";
import type EngineContext from "#lib/engine/context.js";
import Engine from "#lib/engine/engine.js";
import { Camera, Scene } from "#lib/engine/index.js";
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

describe("city", () => {
  it("warns and stays engineless when WebGL is not supported", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const city = new City({} as unknown as HTMLCanvasElement);

    expect(warn).toHaveBeenCalledWith("WebGLRenderDriver", "not supported.");
    expect(city.engine).toBeUndefined();

    warn.mockRestore();
  });

  describe("createScene", () => {
    let city: City;
    let engine: Engine;

    beforeEach(() => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      city = new City({} as unknown as HTMLCanvasElement);
      warn.mockRestore();

      engine = new Engine(createStubDriver());
    });

    it("creates camera and environment", () => {
      const scene = city.createScene();

      expect(scene).toBeInstanceOf(Scene);

      const cameraObj = BaseObject.find("Camera")!;
      expect(cameraObj).toBeDefined();

      const [x, y, z] = cameraObj.transform.position;
      expect(x).toBeCloseTo(-0.5 * 1.333 * cityGrid[0].length + 0.25);
      expect(y).toBe(-3);
      expect(z).toBe(-20);

      const env = cameraObj.getComponent(Environment)!;
      expect(Array.from(env.bgColor)).toEqual([0, 0, 0, 0]);

      expect(cameraObj.getComponent(CameraScript)).toBeInstanceOf(CameraScript);
      expect(Camera.main!.baseObject).toBe(cameraObj);
    });

    it("creates the cube root with the camera script hierarchy", () => {
      const scene = city.createScene();

      const cubeRoot = BaseObject.find("CubeRoot")!;
      expect(cubeRoot.getComponent(CubeRootScript)).toBeInstanceOf(
        CubeRootScript,
      );

      // cubes are parented, so only camera and cube root are root objects
      expect(scene.getRootObjects()).toEqual([
        BaseObject.find("Camera"),
        cubeRoot,
      ]);
    });

    it("creates one disabled cube per non-zero grid cell", () => {
      city.createScene();

      const cells: { pos: number[]; height: number }[] = [];
      for (let row = 0; row < cityGrid.length; row++) {
        for (let col = 0; col < cityGrid[row].length; col++) {
          const c = cityGrid[row][col];
          if (c !== 0)
            cells.push({ pos: [col * 1.333, 0, row], height: c * 0.5 });
        }
      }

      const cubeRoot = BaseObject.find("CubeRoot")!;
      const cubes = engine.context.objects.filter(
        (o) => o.getComponent(MeshFilter) != null,
      );

      expect(cubes.length).toBe(cells.length);
      expect(cells.length).toBeGreaterThan(0);

      cubes.forEach((cube, i) => {
        // vec3 is Float32-backed, so compare with a tolerance
        const pos = cube.transform.position;
        expect(pos[0]).toBeCloseTo(cells[i].pos[0], 5);
        expect(pos[1]).toBe(0);
        expect(pos[2]).toBe(cells[i].pos[2]);
        expect(Array.from(cube.transform.scale)).toEqual([
          1,
          cells[i].height,
          1,
        ]);
        expect(cube.transform.parent).toBe(cubeRoot.transform);
        expect(cube.getComponent(Renderer)!.enabled).toBe(false);
        expect(cube.getComponent(MeshFilter)!.mesh).toBeInstanceOf(Cube);
      });
    });

    it("builds the cube mesh from 12 triangles", () => {
      city.createScene();

      const cube = engine.context.objects.find(
        (o) => o.getComponent(MeshFilter) != null,
      )!;
      const mesh = cube.getComponent(MeshFilter)!.mesh!;

      expect(mesh.vertices!.length).toBe(36);
      expect(mesh.triangles!.length).toBe(36);
      expect(mesh.normals!.length).toBe(36);
    });
  });
});
