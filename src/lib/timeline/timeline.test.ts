import Clip from "#lib/timeline/clip.js";
import Timeline from "#lib/timeline/timeline.js";
import Track from "#lib/timeline/track.js";
import { describe, expect, it } from "vitest";

describe("timeline", () => {
  it("generates keys for unnamed tracks", () => {
    const timeline = new Timeline();

    // quirk: tracks is a plain object, so tracks.length is undefined
    expect(timeline.addTrack("").name).toBe("track-undefined");
    expect(timeline.addTrack("").name).toBe("track-undefined-copy");
  });

  it("appends -copy for duplicate keys", () => {
    const timeline = new Timeline();
    timeline.addTrack("foo");

    expect(timeline.addTrack("foo").name).toBe("foo-copy");
  });

  it("creates tracks lazily and returns the same instance", () => {
    const timeline = new Timeline();

    const track = timeline.track("a");

    expect(track).toBeInstanceOf(Track);
    expect(track!.name).toBe("a");
    expect(timeline.track("a")).toBe(track);
    expect(timeline.tracks["a"]).toBe(track);
  });

  it("adds clips from constructor descriptions", () => {
    const timeline = new Timeline({ a: [[0, 2, { x: 0 }, { x: 10 }]] });

    const clips = timeline.track("a")!.clips;
    expect(clips.length).toBe(1);
    expect(clips[0]).toBeInstanceOf(Clip);
    expect([clips[0].start, clips[0].end]).toEqual([0, 2]);
  });

  it("addClip returns the clip on the (lazily created) track", () => {
    const timeline = new Timeline();

    const clip = timeline.addClip("t", 5, 10, { x: 1 });

    expect(clip).toBeInstanceOf(Clip);
    expect(timeline.track("t")!.clips).toEqual([clip]);
  });

  it("addClips concatenates the clips of all tracks", () => {
    const timeline = new Timeline();

    const clips = timeline.addClips({
      a: [[0, 2, { x: 0 }]],
      b: [
        [2, 4, { y: 1 }],
        [4, 6, { y: 2 }],
      ],
    });

    expect(clips.length).toBe(3);
    expect(timeline.track("a")!.clips.length).toBe(1);
    expect(timeline.track("b")!.clips.length).toBe(2);
  });

  it("state includes every track, even without clips", () => {
    const timeline = new Timeline();
    timeline.addTrack("empty");
    timeline.addClip("a", 0, 2, { x: 1 });

    expect(timeline.state(1)).toEqual({ empty: {}, a: { x: 1 } });
  });

  it("state interpolates clip states", () => {
    const timeline = new Timeline();
    timeline.addClip("a", 0, 2, { x: 0 }, { x: 10 });

    expect(timeline.state(1)).toEqual({ a: { x: 5 } });
  });
});
