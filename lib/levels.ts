import type { Level } from "./types";

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "Straight charge",
    hint: "The battery is straight ahead. Walk forward until you reach it.",
    width: 5,
    height: 3,
    start: { x: 0, y: 1, dir: "east" },
    battery: { x: 3, y: 1 },
    walls: [],
    maxCommands: 6,
  },
  {
    id: 2,
    title: "First corner",
    hint: "Go forward, turn left, then keep going to the battery.",
    width: 5,
    height: 5,
    start: { x: 0, y: 4, dir: "east" },
    battery: { x: 4, y: 0 },
    walls: [],
    maxCommands: 10,
  },
  {
    id: 3,
    title: "Watch the crate",
    hint: "A crate blocks the straight path. Drive around it.",
    width: 5,
    height: 5,
    start: { x: 0, y: 2, dir: "east" },
    battery: { x: 4, y: 2 },
    walls: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
    ],
    maxCommands: 12,
  },
  {
    id: 4,
    title: "Short program",
    hint: "You only have 6 command slots. Plan the turns before you run.",
    width: 5,
    height: 5,
    start: { x: 0, y: 0, dir: "east" },
    battery: { x: 2, y: 2 },
    walls: [
      { x: 1, y: 1 },
      { x: 3, y: 0 },
      { x: 3, y: 1 },
    ],
    maxCommands: 6,
  },
  {
    id: 5,
    title: "Workshop maze",
    hint: "The battery is tucked behind the crates. Take the long way around.",
    width: 6,
    height: 6,
    start: { x: 0, y: 5, dir: "east" },
    battery: { x: 5, y: 0 },
    walls: [
      { x: 1, y: 4 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
      { x: 3, y: 3 },
      { x: 3, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 4 },
      { x: 4, y: 3 },
    ],
    maxCommands: 16,
  },
];

export function getLevel(id: number): Level | undefined {
  return LEVELS.find((level) => level.id === id);
}
