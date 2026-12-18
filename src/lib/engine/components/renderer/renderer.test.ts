import Behaviour from '#lib/engine/components/behaviour.js';
import Component from '#lib/engine/components/component.js';
import Environment from '#lib/engine/components/renderer/environment.js';
import MeshRenderer from '#lib/engine/components/renderer/mesh-renderer.js';
import Renderer from '#lib/engine/components/renderer/renderer.js';
import Material from '#lib/engine/renderer/material.js';
import Shader from '#lib/engine/renderer/shader.js';
import { vec4 } from 'gl-matrix';
import { describe, expect, it } from 'vitest';

describe('renderer', () => {
  it('extends Component, not Behaviour', () => {
    const renderer = new Renderer();

    expect(renderer).toBeInstanceOf(Component);
    expect(renderer).not.toBeInstanceOf(Behaviour);
  });

  it('is enabled with an empty material list by default', () => {
    const renderer = new Renderer();

    expect(renderer.enabled).toBe(true);
    expect(renderer.materials).toEqual([]);
    expect(renderer.material).toBeUndefined();
  });

  it('exposes the first material', () => {
    const renderer = new Renderer();
    const material = new Material(new Shader('vert', 'frag'));

    renderer.materials.push(material);

    expect(renderer.material).toBe(material);
  });
});

describe('mesh-renderer', () => {
  it('is a renderer', () => {
    expect(new MeshRenderer()).toBeInstanceOf(Renderer);
  });
});

describe('environment', () => {
  it('defaults to an opaque black background', () => {
    const environment = new Environment();

    expect(environment).toBeInstanceOf(Component);
    expect(environment.bgColor).toEqual(vec4.fromValues(0.0, 0.0, 0.0, 1.0));
  });
});
