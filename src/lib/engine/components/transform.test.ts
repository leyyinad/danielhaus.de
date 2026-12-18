import Transform, { PI_BY_180 } from "#lib/engine/components/transform.js";
import { mat4, quat, vec3 } from "gl-matrix";
import { describe, expect, it } from "vitest";

describe("transform", () => {
  it("initializes", () => {
    const transform = new Transform();

    const zero = vec3.create();
    const one = vec3.fromValues(1.0, 1.0, 1.0);
    const quatZero = quat.create();

    expect(transform.position).toEqual(zero);
    expect(transform.localPosition).toEqual(zero);
    expect(transform.rotation).toEqual(quatZero);
    expect(transform.scale).toEqual(one);

    expect(transform.matrix).toEqual(mat4.create());
  });

  it("scales", () => {
    const transform = new Transform();

    transform.scale = [2.0, 2.0, 2.0];

    expect(transform.scale).toEqual(vec3.fromValues(2.0, 2.0, 2.0));
    expect(transform.matrix).toEqual(
      mat4.fromValues(
        2.0,
        0.0,
        0.0,
        0.0,
        0.0,
        2.0,
        0.0,
        0.0,
        0.0,
        0.0,
        2.0,
        0.0,
        0.0,
        0.0,
        0.0,
        1.0,
      ),
    );
  });

  it("exports PI_BY_180", () => {
    expect(PI_BY_180).toBe(Math.PI / 180.0);
  });

  it("keeps the same instances when assigning equal values", () => {
    const transform = new Transform();

    const position = transform.position;
    const rotation = transform.rotation;
    const scale = transform.scale;

    transform.position = vec3.fromValues(0.0, 0.0, 0.0);
    transform.rotation = quat.create();
    transform.scale = vec3.fromValues(1.0, 1.0, 1.0);

    expect(transform.position).toBe(position);
    expect(transform.rotation).toBe(rotation);
    expect(transform.scale).toBe(scale);
  });

  it("syncs position and localPosition without a parent", () => {
    const transform = new Transform();

    transform.position = vec3.fromValues(1, 2, 3);
    expect(transform.localPosition).toEqual(vec3.fromValues(1, 2, 3));

    transform.localPosition = vec3.fromValues(4, 5, 6);
    expect(transform.position).toEqual(vec3.fromValues(4, 5, 6));
  });

  it("offsets position and localPosition by the parent", () => {
    const parent = new Transform();
    const child = new Transform();

    parent.position = vec3.fromValues(1, 0, 0);
    child.parent = parent;

    child.position = vec3.fromValues(3, 0, 0);
    expect(child.localPosition).toEqual(vec3.fromValues(2, 0, 0));

    child.localPosition = vec3.fromValues(0, 1, 0);
    expect(child.position).toEqual(vec3.fromValues(1, 1, 0));
  });

  it("translate adds to the position", () => {
    const transform = new Transform();

    transform.position = vec3.fromValues(1, 1, 1);
    transform.translate(1, 2, 3);

    expect(transform.position).toEqual(vec3.fromValues(2, 3, 4));
  });

  it("ignores zero rotations", () => {
    const transform = new Transform();
    const rotation = transform.rotation;

    transform.rotateX(0);
    transform.rotateY(0);
    transform.rotateZ(0);

    expect(transform.rotation).toBe(rotation);
    expect(transform.rotation).toEqual(quat.create());
  });

  it("rotates around each axis in degrees", () => {
    const x = new Transform();
    x.rotateX(90);
    const qx = quat.create();
    quat.rotateX(qx, quat.create(), 90 * PI_BY_180);
    expect(x.rotation).toEqual(qx);

    const y = new Transform();
    y.rotateY(-90);
    const qy = quat.create();
    quat.rotateY(qy, quat.create(), -90 * PI_BY_180);
    expect(y.rotation).toEqual(qy);

    const z = new Transform();
    z.rotateZ(45);
    const qz = quat.create();
    quat.rotateZ(qz, quat.create(), 45 * PI_BY_180);
    expect(z.rotation).toEqual(qz);
  });

  it("caches the matrix and updates it in place", () => {
    const transform = new Transform();

    const first = transform.matrix;
    expect(transform.matrix).toBe(first);

    transform.translate(1, 0, 0);

    const second = transform.matrix;
    expect(second).toBe(first);
    expect(second[12]).toBe(1);
  });

  it("decomposes an assigned matrix", () => {
    const transform = new Transform();

    const m = mat4.create();
    const q = quat.create();
    quat.rotateY(q, q, Math.PI / 2);
    mat4.fromRotationTranslationScale(
      m,
      q,
      vec3.fromValues(2, 3, 4),
      vec3.fromValues(1, 2, 1),
    );

    transform.matrix = m;

    expect(transform.position).toEqual(vec3.fromValues(2, 3, 4));
    // float32 roundtrip through fromRotationTranslationScale/getScaling
    expect(transform.scale[0]).toBeCloseTo(1, 5);
    expect(transform.scale[1]).toBeCloseTo(2, 5);
    expect(transform.scale[2]).toBeCloseTo(1, 5);
    expect(transform.rotation).toEqual(q);
    // quirk: the position setter receives the mutated _position reference,
    // so localPosition is not updated
    expect(transform.localPosition).toEqual(vec3.create());
  });

  it("ignores an equal matrix, keeping pending changes", () => {
    const transform = new Transform();

    transform.translate(1, 0, 0);
    const stale = mat4.clone(transform.matrix);

    transform.translate(0, 0, 1);
    transform.matrix = stale;

    // the setter early-returns on the equal matrix, so the pending
    // translate(0, 0, 1) survives the next recompute
    expect(transform.matrix[12]).toBe(1);
    expect(transform.matrix[14]).toBe(1);
  });

  it("lookAt turns the transform towards a point", () => {
    const transform = new Transform();
    const eye = vec3.fromValues(1, 2, 3);
    const center = vec3.fromValues(0, 0, 0);

    transform.position = vec3.clone(eye);

    // gl-matrix computes the lookAt translation itself, so reuse it as expectation
    const reference = mat4.create();
    mat4.lookAt(reference, eye, center, vec3.fromValues(0, 1, 0));
    const expectedTranslation = mat4.getTranslation(vec3.create(), reference);

    transform.lookAt(center);

    expect(transform.position).toEqual(expectedTranslation);
    expect(quat.equals(transform.rotation, quat.create())).toBe(false);
    // quirk: getTranslation mutates _position in place, and the position
    // setter receives that same reference, so vec3.equals early-returns and
    // localPosition keeps its stale value
    expect(transform.localPosition).toEqual(vec3.fromValues(1, 2, 3));
  });
});
