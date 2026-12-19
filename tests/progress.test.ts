import { describe, expect, it } from "vitest";
import { completeLevel, EMPTY_PROGRESS, normalizeProgress } from "../lib/progress";

describe("progress", () => {
  it("starts with only level 1 unlocked", () => {
    expect(EMPTY_PROGRESS).toEqual({ unlocked: 1, completed: [] });
  });

  it("unlocks the next level after a completion", () => {
    const next = completeLevel(EMPTY_PROGRESS, 1, 5);
    expect(next.completed).toEqual([1]);
    expect(next.unlocked).toBe(2);
  });

  it("does not lock later progress if an earlier level is replayed", () => {
    const afterTwo = completeLevel(completeLevel(EMPTY_PROGRESS, 1, 5), 2, 5);
    const replay = completeLevel(afterTwo, 1, 5);
    expect(replay.unlocked).toBe(3);
    expect(replay.completed).toEqual([1, 2]);
  });

  it("ignores corrupt saved data", () => {
    expect(normalizeProgress({ unlocked: 99, completed: ["nope", 2] }, 5)).toEqual({
      unlocked: 5,
      completed: [2],
    });
  });
});
