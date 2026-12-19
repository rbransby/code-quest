import type { Command, Direction, Level, Point, RobotState, RunResult } from "./types";

const LEFT: Record<Direction, Direction> = {
  north: "west",
  west: "south",
  south: "east",
  east: "north",
};

const RIGHT: Record<Direction, Direction> = {
  north: "east",
  east: "south",
  south: "west",
  west: "north",
};

const STEP: Record<Direction, Point> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

export function keyOf(point: Point): string {
  return `${point.x},${point.y}`;
}

export function wallSet(level: Level): Set<string> {
  return new Set(level.walls.map(keyOf));
}

export function turn(dir: Direction, command: "left" | "right"): Direction {
  return command === "left" ? LEFT[dir] : RIGHT[dir];
}

export function runProgram(level: Level, commands: Command[]): RunResult {
  const walls = wallSet(level);
  let state: RobotState = { ...level.start };
  const path: RobotState[] = [{ ...state }];
  let collected = state.x === level.battery.x && state.y === level.battery.y;

  for (const command of commands) {
    if (command === "left" || command === "right") {
      state = { ...state, dir: turn(state.dir, command) };
      path.push({ ...state });
      continue;
    }

    const step = STEP[state.dir];
    const next = { x: state.x + step.x, y: state.y + step.y };
    const outOfBounds =
      next.x < 0 || next.y < 0 || next.x >= level.width || next.y >= level.height;
    if (outOfBounds || walls.has(keyOf(next))) {
      return {
        ok: false,
        collected,
        crashed: true,
        crashReason: outOfBounds ? "bounds" : "wall",
        path,
        finalState: state,
      };
    }

    state = { ...next, dir: state.dir };
    path.push({ ...state });
    if (state.x === level.battery.x && state.y === level.battery.y) {
      collected = true;
    }
  }

  return {
    ok: collected,
    collected,
    crashed: false,
    crashReason: null,
    path,
    finalState: state,
  };
}
