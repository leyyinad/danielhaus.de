import BufferMap from '#lib/engine/drivers/webgl/buffer-map.js';
import Mesh, { BufferType } from '#lib/engine/geom/mesh.js';
import { describe, expect, it } from 'vitest';

describe('buffer-map', () => {
  it('returns undefined for unknown entries', () => {
    const map = new BufferMap<string>();

    expect(map.get(new Mesh(), BufferType.VERTEX)).toBeUndefined();
  });

  it('stores and retrieves buffers per mesh and type', () => {
    const map = new BufferMap<string>();
    const a = new Mesh();
    const b = new Mesh();

    map.set(a, BufferType.VERTEX, 'a-vertex');
    map.set(a, BufferType.NORMAL, 'a-normal');
    map.set(b, BufferType.VERTEX, 'b-vertex');

    expect(map.get(a, BufferType.VERTEX)).toBe('a-vertex');
    expect(map.get(a, BufferType.NORMAL)).toBe('a-normal');
    expect(map.get(b, BufferType.VERTEX)).toBe('b-vertex');
    expect(map.get(b, BufferType.NORMAL)).toBeUndefined();
  });

  it('overwrites existing entries', () => {
    const map = new BufferMap<string>();
    const mesh = new Mesh();

    map.set(mesh, BufferType.VERTEX, 'first');
    map.set(mesh, BufferType.VERTEX, 'second');

    expect(map.get(mesh, BufferType.VERTEX)).toBe('second');
  });
});
