import { describe, expect, it } from "vitest";
import { LEVELS } from "../lib/levels";
import { runProgram } from "../lib/runner";
import { findSolution } from "../lib/solve";

describe("command runner", () => {
  it("collects the battery on a straight path", () => {
    const result = runProgram(LEVELS[0], ["forward", "forward", "forward"]);
    expect(result.ok).toBe(true);
    expect(result.finalState).toMatchObject({ x: 3, y: 1, dir: "east" });
  });

  it("fails when the robot walks off the board", () => {
    const result = runProgram(LEVELS[0], ["left", "forward", "forward"]);
    expect(result.ok).toBe(false);
    expect(result.crashReason).toBe("bounds");
  });

  it("fails when the robot hits a crate", () => {
    const result = runProgram(LEVELS[2], ["forward", "forward"]);
    expect(result.ok).toBe(false);
    expect(result.crashReason).toBe("wall");
  });

  it("does not treat a miss as success", () => {
    const result = runProgram(LEVELS[0], ["forward"]);
    expect(result.ok).toBe(false);
    expect(result.collected).toBe(false);
    expect(result.crashed).toBe(false);
  });
});

describe("level pack", () => {
  it("gets harder: later levels allow more planning pressure", () => {
    expect(LEVELS).toHaveLength(5);
    expect(LEVELS[3].maxCommands).toBeLessThan(LEVELS[2].maxCommands);
    expect(LEVELS[4].walls.length).toBeGreaterThan(LEVELS[2].walls.length);
  });

  it("has a solution for every level within the command limit", () => {
    for (const level of LEVELS) {
      const solution = findSolution(level);
      expect(solution, `level ${level.id} should be solvable`).not.toBeNull();
      expect(solution!.length).toBeLessThanOrEqual(level.maxCommands);
      expect(runProgram(level, solution!).ok).toBe(true);
    }
  });
});
