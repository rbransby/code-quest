export type Direction = "north" | "east" | "south" | "west";
export type Command = "forward" | "left" | "right";

export type Point = { x: number; y: number };

export type Level = {
  id: number;
  title: string;
  hint: string;
  width: number;
  height: number;
  start: Point & { dir: Direction };
  battery: Point;
  walls: Point[];
  maxCommands: number;
};

export type RobotState = Point & { dir: Direction };

export type RunResult = {
  ok: boolean;
  collected: boolean;
  crashed: boolean;
  crashReason: "wall" | "bounds" | null;
  path: RobotState[];
  finalState: RobotState;
};
