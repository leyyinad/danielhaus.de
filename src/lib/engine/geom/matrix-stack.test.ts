import MatrixStack from '#lib/engine/geom/matrix-stack.js';
import { mat4 } from 'gl-matrix';
import { describe, expect, it } from 'vitest';

describe('matrix-stack', () => {
  it('starts with a single identity matrix', () => {
    const stack = new MatrixStack();

    expect(stack.stack).toHaveLength(1);
    expect(mat4.equals(stack.stack[0], mat4.create())).toBe(true);
    expect(mat4.equals(stack.current, mat4.create())).toBe(true);
  });

  it('push exposes the same matrix reference as current', () => {
    const stack = new MatrixStack();
    const m = mat4.create();

    stack.push(m);

    expect(stack.stack).toHaveLength(2);
    expect(stack.current).toBe(m);
  });

  it('pop returns to the previous matrix', () => {
    const stack = new MatrixStack();

    stack.push(mat4.create());
    stack.pop();

    expect(stack.stack).toHaveLength(1);
    expect(mat4.equals(stack.current, mat4.create())).toBe(true);
  });

  it('pop on an empty stack restores identity', () => {
    const stack = new MatrixStack();

    stack.pop();

    expect(stack.stack).toHaveLength(1);
    expect(mat4.equals(stack.current, mat4.create())).toBe(true);
  });
});
