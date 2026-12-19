"use client";

import { useEffect, useMemo, useState } from "react";
import { LEVELS, getLevel } from "@/lib/levels";
import {
  completeLevel,
  EMPTY_PROGRESS,
  loadLocalProgress,
  saveLocalProgress,
  type Progress,
} from "@/lib/progress";
import { runProgram } from "@/lib/runner";
import { isSupabaseConfigured, loadRemoteProgress, saveRemoteProgress } from "@/lib/supabase";
import type { Command, RobotState } from "@/lib/types";

const COMMAND_LABEL: Record<Command, string> = {
  forward: "Forward",
  left: "Turn left",
  right: "Turn right",
};

function deviceId(): string {
  const key = "code-quest-device-id";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const created = crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
}

export function Game() {
  const [levelId, setLevelId] = useState(1);
  const [program, setProgram] = useState<Command[]>([]);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [robot, setRobot] = useState<RobotState>(LEVELS[0].start);
  const [message, setMessage] = useState("Build a program, then press Run.");
  const [tone, setTone] = useState<"neutral" | "good" | "bad">("neutral");
  const [running, setRunning] = useState(false);
  const [saveMode, setSaveMode] = useState("Progress saves in this browser.");

  const level = getLevel(levelId) ?? LEVELS[0];

  useEffect(() => {
    const local = loadLocalProgress(LEVELS.length);
    setProgress(local);
    setRobot(LEVELS[0].start);

    if (!isSupabaseConfigured()) return;
    setSaveMode("Checking saved progress…");
    void loadRemoteProgress(deviceId(), LEVELS.length).then((remote) => {
      if (!remote) {
        setSaveMode("Supabase is configured, but no remote progress was loaded.");
        return;
      }
      setProgress(remote);
      saveLocalProgress(remote);
      setSaveMode("Progress is saved in this browser and Supabase.");
    });
  }, []);

  useEffect(() => {
    setProgram([]);
    setRobot(level.start);
    setRunning(false);
    setTone("neutral");
    setMessage(level.hint);
  }, [level]);

  const cells = useMemo(() => {
    const walls = new Set(level.walls.map((wall) => `${wall.x},${wall.y}`));
    return Array.from({ length: level.height * level.width }, (_, index) => {
      const x = index % level.width;
      const y = Math.floor(index / level.width);
      return { x, y, wall: walls.has(`${x},${y}`) };
    });
  }, [level]);

  function persist(next: Progress) {
    setProgress(next);
    saveLocalProgress(next);
    if (isSupabaseConfigured()) {
      void saveRemoteProgress(deviceId(), next);
    }
  }

  function addCommand(command: Command) {
    if (running || program.length >= level.maxCommands) return;
    setProgram((current) => [...current, command]);
  }

  async function run() {
    if (running) return;
    setRunning(true);
    setTone("neutral");
    setMessage("Running…");
    const result = runProgram(level, program);

    for (const step of result.path) {
      setRobot(step);
      await new Promise((resolve) => setTimeout(resolve, 280));
    }

    if (result.ok) {
      persist(completeLevel(progress, level.id, LEVELS.length));
      setTone("good");
      setMessage(
        level.id === LEVELS.length
          ? "Battery collected! You finished the first workshop."
          : "Battery collected! Next level unlocked.",
      );
    } else if (result.crashed) {
      setTone("bad");
      setMessage(
        result.crashReason === "wall"
          ? "Bump! The robot hit a crate. Reset and try a new program."
          : "The robot rolled off the board. Reset and try again.",
      );
    } else {
      setTone("bad");
      setMessage("The robot stopped before the battery. Add or change commands.");
    }
    setRunning(false);
  }

  function resetLevel() {
    if (running) return;
    setRobot(level.start);
    setTone("neutral");
    setMessage(level.hint);
  }

  return (
    <main className="page">
      <header className="hero">
        <h1>Code Quest</h1>
        <p>Help the robot collect the battery. Each finished level unlocks a harder one.</p>
      </header>

      <div className="levels" aria-label="Levels">
        {LEVELS.map((item) => {
          const locked = item.id > progress.unlocked;
          return (
            <button
              key={item.id}
              className={item.id === levelId ? "active" : ""}
              disabled={locked || running}
              onClick={() => setLevelId(item.id)}
            >
              {locked ? `Level ${item.id} locked` : `Level ${item.id}`}
            </button>
          );
        })}
      </div>

      <section className="layout">
        <div className="panel">
          <strong>
            Level {level.id}: {level.title}
          </strong>
          <p className="hint">{level.hint}</p>
          <div
            className="board"
            style={{ gridTemplateColumns: `repeat(${level.width}, 1fr)` }}
            aria-label="Workshop board"
          >
            {cells.map((cell) => {
              const isRobot = robot.x === cell.x && robot.y === cell.y;
              const isBattery = level.battery.x === cell.x && level.battery.y === cell.y;
              return (
                <div
                  key={`${cell.x}-${cell.y}`}
                  className={`cell${cell.wall ? " wall" : ""}${isBattery ? " battery" : ""}`}
                >
                  {isRobot ? (
                    <div className={`robot ${robot.dir}`} aria-label={`Robot facing ${robot.dir}`}>
                      ▲
                    </div>
                  ) : cell.wall ? (
                    "▣"
                  ) : isBattery ? (
                    "🔋"
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className={`status ${tone === "neutral" ? "" : tone}`}>{message}</p>
          <p className="hint">{saveMode}</p>
        </div>

        <div className="panel">
          <p className="tray-label">
            Commands {program.length}/{level.maxCommands}
          </p>
          <div className="commands">
            {(Object.keys(COMMAND_LABEL) as Command[]).map((command) => (
              <button
                key={command}
                disabled={running || program.length >= level.maxCommands}
                onClick={() => addCommand(command)}
              >
                {COMMAND_LABEL[command]}
              </button>
            ))}
          </div>

          <div className="program" aria-label="Program">
            {program.length === 0 ? <span className="hint">No commands yet.</span> : null}
            {program.map((command, index) => (
              <button
                key={`${command}-${index}`}
                disabled={running}
                onClick={() => setProgram((current) => current.filter((_, i) => i !== index))}
              >
                {index + 1}. {COMMAND_LABEL[command]}
              </button>
            ))}
          </div>

          <div className="actions">
            <button className="run" disabled={running || program.length === 0} onClick={() => void run()}>
              Run
            </button>
            <button disabled={running} onClick={resetLevel}>
              Reset robot
            </button>
            <button disabled={running} onClick={() => setProgram([])}>
              Clear program
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
