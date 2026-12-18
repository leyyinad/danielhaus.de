import Material from "#lib/engine/renderer/material.js";
import Shader, { ShaderType } from "#lib/engine/renderer/shader.js";
import { describe, expect, it } from "vitest";

describe("shader", () => {
  it("exposes shader types as a numeric enum", () => {
    expect(ShaderType.Vertex).toBe(0);
    expect(ShaderType.Fragment).toBe(1);
  });

  it("stores sources and defaults to empty attribute and uniform maps", () => {
    const shader = new Shader("vert-src", "frag-src");

    expect(shader.vert).toBe("vert-src");
    expect(shader.frag).toBe("frag-src");
    expect(shader.attributes).toBeInstanceOf(Map);
    expect(shader.attributes.size).toBe(0);
    expect(shader.uniforms).toBeInstanceOf(Map);
    expect(shader.uniforms.size).toBe(0);
  });
});

describe("material", () => {
  it("holds its shader", () => {
    const shader = new Shader("vert", "frag");
    const material = new Material(shader);

    expect(material.shader).toBe(shader);
  });
});
