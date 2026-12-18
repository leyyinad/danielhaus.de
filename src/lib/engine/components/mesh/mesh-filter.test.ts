import Component from '#lib/engine/components/component.js';
import MeshFilter from '#lib/engine/components/mesh/mesh-filter.js';
import Mesh from '#lib/engine/geom/mesh.js';
import { describe, expect, it } from 'vitest';

describe('mesh-filter', () => {
  it('holds an assigned mesh', () => {
    const filter = new MeshFilter();
    const mesh = new Mesh();

    expect(filter).toBeInstanceOf(Component);
    expect(filter.mesh).toBeUndefined();

    filter.mesh = mesh;
    expect(filter.mesh).toBe(mesh);
  });
});
