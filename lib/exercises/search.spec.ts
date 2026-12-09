import { describe, expect, it } from "vitest";
import {
  filterExercises,
  groupByMuscle,
  normalizeExerciseName,
  type ExerciseItem,
} from "@/lib/exercises/search";

const item = (
  name: string,
  muscleGroup: ExerciseItem["muscleGroup"],
): ExerciseItem => ({ id: name, name, muscleGroup, own: false });

const list = [
  item("Sentadilla búlgara", "QUADS"),
  item("Press de banca", "CHEST"),
  item("Curl martillo", "BICEPS"),
  item("Curl", "BICEPS"),
  item("Press militar", "SHOULDERS"),
];

describe("normalizeExerciseName", () => {
  it("drops case, accents and extra spaces", () => {
    expect(normalizeExerciseName("  Sentadilla   BÚLGARA ")).toBe(
      "sentadilla bulgara",
    );
  });

  it("treats ñ and ü like their unmarked letters", () => {
    expect(normalizeExerciseName("Ñandú Pingüino")).toBe("nandu pinguino");
  });
});

describe("filterExercises", () => {
  it("returns everything for an empty query", () => {
    expect(filterExercises(list, { query: "  " })).toHaveLength(list.length);
  });

  it("matches substrings without accents or case", () => {
    expect(
      filterExercises(list, { query: "BULGARA" }).map((e) => e.name),
    ).toEqual(["Sentadilla búlgara"]);
    expect(filterExercises(list, { query: "press de" })).toHaveLength(1);
    expect(filterExercises(list, { query: "press banca" })).toHaveLength(0);
  });

  it("combines the muscle group with the text", () => {
    expect(
      filterExercises(list, { query: "press", muscleGroup: "SHOULDERS" }).map(
        (e) => e.name,
      ),
    ).toEqual(["Press militar"]);
  });
});

describe("groupByMuscle", () => {
  it("orders groups by enum, names alphabetically, and skips empty groups", () => {
    expect(
      groupByMuscle(list).map((g) => [
        g.muscleGroup,
        g.exercises.map((e) => e.name),
      ]),
    ).toEqual([
      ["CHEST", ["Press de banca"]],
      ["SHOULDERS", ["Press militar"]],
      ["BICEPS", ["Curl", "Curl martillo"]],
      ["QUADS", ["Sentadilla búlgara"]],
    ]);
  });
});
