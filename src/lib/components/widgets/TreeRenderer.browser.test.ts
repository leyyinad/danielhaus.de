import TreeRenderer from "#lib/components/widgets/TreeRenderer.js";
import { describe, expect, it, vi } from "vitest";

const setup = () => {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", {
    value: 320,
    configurable: true,
  });
  Object.defineProperty(canvas, "clientHeight", {
    value: 200,
    configurable: true,
  });

  const context = canvas.getContext("2d")!;
  const renderer = new TreeRenderer(canvas, context);

  return { canvas, context, renderer };
};

describe("TreeRenderer", () => {
  it("resizes the canvas to its layout size", () => {
    const { canvas } = setup();

    expect(canvas.width).toBe(320);
    expect(canvas.height).toBe(200);
  });

  it("derives branch colors from the depth", () => {
    const { renderer } = setup();

    expect(renderer.getBranchColor(0)).toBe("rgb(16 195 61)");
    expect(renderer.getBranchColor(4)).toBe("rgb(32 131 49)");
  });

  it("draws 2^depth - 1 branch squares", () => {
    const { renderer, context } = setup();
    const fill = vi.spyOn(context, "fill");

    renderer.render(0, 30, 3);

    expect(fill).toHaveBeenCalledTimes(2 ** 3 - 1);
  });

  it("clears the canvas before rendering", () => {
    const { renderer, context } = setup();
    const clearRect = vi.spyOn(context, "clearRect");

    renderer.render(0, 30, 1);

    expect(clearRect).toHaveBeenCalledWith(0, 0, 320, 200);
  });
});
