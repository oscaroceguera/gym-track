import { describe, expect, it } from "vitest";
import { isActiveRoute } from "@/lib/nav";

describe("isActiveRoute", () => {
  it("matches the root only exactly", () => {
    expect(isActiveRoute("/", "/")).toBe(true);
    expect(isActiveRoute("/progreso", "/")).toBe(false);
  });

  it("matches a section and its sub-paths", () => {
    expect(isActiveRoute("/progreso", "/progreso")).toBe(true);
    expect(isActiveRoute("/progreso/semana", "/progreso")).toBe(true);
  });

  it("does not match a path that only shares a prefix", () => {
    expect(isActiveRoute("/progresoX", "/progreso")).toBe(false);
    expect(isActiveRoute("/", "/progreso")).toBe(false);
  });
});
