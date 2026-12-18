import Mesh, { BufferType } from "#lib/engine/geom/mesh.js";
import { describe, expect, it } from "vitest";

describe("mesh", () => {
  it("exposes buffer types as a sequential numeric enum", () => {
    expect(BufferType.VERTEX).toBe(0);
    expect(BufferType.NORMAL).toBe(1);
    expect(BufferType.TANGENT).toBe(2);
    expect(BufferType.UV).toBe(3);
    expect(BufferType.UV8).toBe(10);
    expect(BufferType.TRIANGLE).toBe(11);
  });

  it("names itself after its constructor", () => {
    class Cube extends Mesh {}

    expect(new Mesh().name).toBe("Mesh");
    expect(new Cube().name).toBe("Cube");
  });

  it("collects set buffers in enum order and caches the result", () => {
    const mesh = new Mesh();
    mesh.vertices = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
    ];
    mesh.normals = [
      [0, 0, 1],
      [0, 0, 1],
      [0, 0, 1],
    ];
    mesh.triangles = [0, 1, 2];

    expect(mesh.buffers).toEqual([
      BufferType.VERTEX,
      BufferType.NORMAL,
      BufferType.TRIANGLE,
    ]);
    expect(mesh.buffers).toBe(mesh.buffers);
  });

  it("has no buffers when nothing is set", () => {
    expect(new Mesh().buffers).toEqual([]);
  });

  it("bufferData returns the assigned data", () => {
    const mesh = new Mesh();
    const vertices = [[0, 0, 0]];
    mesh.vertices = vertices;

    expect(mesh.bufferData(BufferType.VERTEX)).toBe(vertices);
    expect(mesh.bufferData(BufferType.NORMAL)).toBeUndefined();
  });

  it("bufferData rejects invalid types", () => {
    expect(() => new Mesh().bufferData(999 as BufferType)).toThrow(
      "Invalid buffer type",
    );
  });

  it("bufferItemSize maps types to component counts", () => {
    const mesh = new Mesh();

    expect(mesh.bufferItemSize(BufferType.TRIANGLE)).toBe(1);
    expect(mesh.bufferItemSize(BufferType.VERTEX)).toBe(3);
    expect(mesh.bufferItemSize(BufferType.NORMAL)).toBe(3);
    expect(mesh.bufferItemSize(BufferType.TANGENT)).toBe(4);
    expect(mesh.bufferItemSize(BufferType.UV)).toBe(2);
    expect(mesh.bufferItemSize(BufferType.UV8)).toBe(2);
    expect(mesh.bufferItemSize(999 as BufferType)).toBe(0);
  });

  it("bufferArray flattens vector data", () => {
    const mesh = new Mesh();
    mesh.vertices = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    mesh.tangents = [[1, 0, 0, 1]];
    mesh.uv = [
      [0, 1],
      [1, 0],
    ];

    expect(mesh.bufferArray(BufferType.VERTEX)).toEqual(
      new Float32Array([1, 2, 3, 4, 5, 6]),
    );
    expect(mesh.bufferArray(BufferType.TANGENT)).toEqual(
      new Float32Array([1, 0, 0, 1]),
    );
    expect(mesh.bufferArray(BufferType.UV)).toEqual(
      new Float32Array([0, 1, 1, 0]),
    );
  });

  it("bufferArray uses Uint16Array for triangles", () => {
    const mesh = new Mesh();
    mesh.triangles = [0, 1, 2, 65535];

    expect(mesh.bufferArray(BufferType.TRIANGLE)).toEqual(
      new Uint16Array([0, 1, 2, 65535]),
    );
  });

  it("bufferArray is undefined for unset buffers", () => {
    expect(new Mesh().bufferArray(BufferType.NORMAL)).toBeUndefined();
  });

  it("bufferArray rejects invalid types", () => {
    expect(() => new Mesh().bufferArray(999 as BufferType)).toThrow(
      "Invalid buffer type",
    );
  });
});
