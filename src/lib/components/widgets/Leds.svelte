<script lang="ts">
  import { browser } from "$app/env";
  import { zero } from "#lib/led-anim/index.js";
  import type {
    LedAnimComponentConfig,
    LedAnimGeneratorComponent,
  } from "#lib/led-anim/types.js";
  import { OFF, ON } from "#lib/led-anim/utils.js";
  import { onDestroy, onMount } from "svelte";

  interface Props {
    width?: number;
    height?: number;
    gap?: number;
    pw?: number;
    ph?: number;
    delay?: number;
    fn?: LedAnimGeneratorComponent;
  }

  let {
    width = 8,
    height = 8,
    gap = 2.0,
    pw = 8.0,
    ph = 8.0,
    delay = 10,
    fn = zero,
  }: Props = $props();

  let canvas: HTMLCanvasElement;
  let context: CanvasRenderingContext2D;

  let count = $derived(width * height);
  let resX = $derived(width * pw + (width - 1) * gap);
  let resY = $derived(height * ph + (height - 1) * gap);
  let offset = 0;

  let running = false;

  export function start() {
    running = true;
    requestAnimationFrame(loop);
  }

  export function pause() {
    running = false;
  }

  const init = (canvas: HTMLCanvasElement) => {
    context = canvas.getContext("2d")!;

    canvas.width = resX;
    canvas.height = resY;

    running = true;

    requestAnimationFrame(loop);
  };

  const tick = (time: number) => {
    context.clearRect(0, 0, canvas.width, canvas.height);

    const mx = Array(count);
    const config: LedAnimComponentConfig = {
      width,
      height,
      time: time - offset,
      t: time * 0.001,
      i: 0,
      start: 0,
    };

    for (let i = 0; i < count; i++) {
      const x = i % width;
      const y = Math.floor(i / width);

      const c = fn(x, y, { ...config, i });
      if (c >= ON) {
        mx[i] = ON;
      } else if (c <= 0.0) {
        mx[i] = OFF;
      } else {
        mx[i] = c;
      }
    }

    mx.forEach((c, i) => {
      context.fillStyle = `rgba(255 255 255 / ${c})`;

      const x = i % width;
      const y = Math.floor(i / width);

      context.beginPath();
      context.roundRect((pw + gap) * x, (ph + gap) * y, pw, ph, 3);
      context.fill();
    });
  };

  const loop = (time: number) => {
    if (!running) return;

    tick(time);

    setTimeout(() => {
      requestAnimationFrame(loop);
    }, delay);
  };

  if (browser) {
    onMount(() => {
      init(canvas);
    });

    onDestroy(() => {
      running = false;
    });
  }
</script>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
  }
</style>
