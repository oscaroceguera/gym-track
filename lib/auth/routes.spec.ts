import { describe, expect, it } from "vitest";
import { isAuthPage, isPublicPath, safeNextPath } from "./routes";

describe("isPublicPath", () => {
  it.each(["/login", "/registro", "/auth/confirm", "/offline"])(
    "%s is public",
    (path) => {
      expect(isPublicPath(path)).toBe(true);
    },
  );

  it.each(["/", "/progreso", "/loginx", "/authx", "/entrenamientos/1"])(
    "%s needs a session",
    (path) => {
      expect(isPublicPath(path)).toBe(false);
    },
  );
});

describe("isAuthPage", () => {
  it("matches login and sign-up only", () => {
    expect(isAuthPage("/login")).toBe(true);
    expect(isAuthPage("/registro")).toBe(true);
    expect(isAuthPage("/auth/confirm")).toBe(false);
    expect(isAuthPage("/")).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("keeps same-origin relative paths", () => {
    expect(safeNextPath("/progreso")).toBe("/progreso");
    expect(safeNextPath("/entrenamientos?x=1")).toBe("/entrenamientos?x=1");
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "evil",
    "",
    null,
    undefined,
  ])("falls back to / for %s", (value) => {
    expect(safeNextPath(value)).toBe("/");
  });
});
