import { runProgram } from "./runner";
import type { Command, Level } from "./types";

const COMMANDS: Command[] = ["forward", "left", "right"];

export function findSolution(level: Level): Command[] | null {
  const queue: Command[][] = [[]];
  const seen = new Set<string>([
    `${level.start.x},${level.start.y},${level.start.dir},0`,
  ]);

  while (queue.length > 0) {
    const commands = queue.shift()!;
    const result = runProgram(level, commands);
    if (result.ok) return commands;
    if (commands.length >= level.maxCommands || result.crashed) continue;

    for (const command of COMMANDS) {
      const next = [...commands, command];
      const preview = runProgram(level, next);
      const stamp = `${preview.finalState.x},${preview.finalState.y},${preview.finalState.dir},${next.length}`;
      if (seen.has(stamp)) continue;
      seen.add(stamp);
      queue.push(next);
    }
  }

  return null;
}
