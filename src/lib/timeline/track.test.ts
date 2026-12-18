import Clip from "#lib/timeline/clip.js";
import Track from "#lib/timeline/track.js";
import { describe, expect, it } from "vitest";

describe("track", () => {
  it("stores its name", () => {
    expect(new Track("foo").name).toBe("foo");
  });

  it("addClip creates, sorts and returns the clip", () => {
    const track = new Track("t");

    const clip = track.addClip(0, 2, { x: 1 });

    expect(clip).toBeInstanceOf(Clip);
    expect(track.clips).toEqual([clip]);
  });

  it("addClips creates all clips", () => {
    const track = new Track("t");

    const clips = track.addClips([0, 2, { x: 1 }], [2, 4, { x: 2 }]);

    expect(clips.length).toBe(2);
    expect(track.clips).toEqual(clips);
  });

  it("sorts clips by end, later starts first on ties", () => {
    const track = new Track("t");

    track.addClips([0, 10, {}], [5, 10, {}], [0, 5, {}]);

    expect(track.clips.map((c) => [c.start, c.end])).toEqual([
      [0, 5],
      [5, 10],
      [0, 10],
    ]);
  });

  it("removeClips empties the track", () => {
    const track = new Track("t");
    track.addClip(0, 1, {});

    track.removeClips();

    expect(track.clips).toEqual([]);
  });

  it("state applies ended clips first, then the active clip", () => {
    const track = new Track("t");
    track.addClip(0, 2, { a: 1 }, { a: 2 });
    track.addClip(2, 4, { b: 10 }, { b: 20 });

    expect(track.state(3)).toEqual({ a: 2, b: 15 });
  });

  it("state uses the end state of finished clips", () => {
    const track = new Track("t");
    track.addClip(0, 2, { x: 0 }, { x: 10 });

    expect(track.state(4)).toEqual({ x: 10 });
  });

  it("state ignores clips that have not started", () => {
    const track = new Track("t");
    track.addClip(10, 20, { c: 1 });

    expect(track.state(3)).toEqual({});
  });
});
