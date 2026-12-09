import { describe, expect, it } from "vitest";
import { moveItem } from "@/lib/templates/order";

const list = ["a", "b", "c"];

describe("moveItem", () => {
  it("moves up and down without mutating", () => {
    expect(moveItem(list, 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(list, 1, 1)).toEqual(["a", "c", "b"]);
    expect(list).toEqual(["a", "b", "c"]);
  });

  it("leaves the list as is at the edges", () => {
    expect(moveItem(list, 0, -1)).toBe(list);
    expect(moveItem(list, 2, 1)).toBe(list);
    expect(moveItem(list, 5, -1)).toBe(list);
  });
});
