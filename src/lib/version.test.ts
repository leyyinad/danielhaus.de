import { branch, buildDate, commit, release, version } from "#lib/version.js";
import { describe, expect, it } from "vitest";

describe("version", () => {
  it("exposes the build metadata as strings", () => {
    expect(typeof branch).toBe("string");
    expect(typeof buildDate).toBe("string");
    expect(typeof commit).toBe("string");
    expect(typeof release).toBe("string");
  });

  it("derives the version string from the build environment", () => {
    expect(version).toBe(
      release
        ? release
        : [branch, commit?.substring(0, 7)].filter(Boolean).join("-"),
    );
  });
});
