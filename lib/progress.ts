export const PROGRESS_KEY = "code-quest-progress-v1";

export type Progress = {
  unlocked: number;
  completed: number[];
};

export const EMPTY_PROGRESS: Progress = {
  unlocked: 1,
  completed: [],
};

export function normalizeProgress(value: unknown, levelCount: number): Progress {
  if (!value || typeof value !== "object") return { ...EMPTY_PROGRESS };
  const record = value as { unlocked?: unknown; completed?: unknown };
  const completed = Array.isArray(record.completed)
    ? [...new Set(record.completed.filter((id) => Number.isInteger(id) && id >= 1 && id <= levelCount))].sort(
        (a, b) => a - b,
      )
    : [];
  const highestCompleted = completed.at(-1) ?? 0;
  const unlocked = Math.min(
    levelCount,
    Math.max(1, Number.isInteger(record.unlocked) ? Number(record.unlocked) : 1, highestCompleted + 1),
  );
  return { unlocked, completed };
}

export function completeLevel(progress: Progress, levelId: number, levelCount: number): Progress {
  const completed = progress.completed.includes(levelId)
    ? progress.completed
    : [...progress.completed, levelId].sort((a, b) => a - b);
  return normalizeProgress(
    {
      unlocked: Math.max(progress.unlocked, Math.min(levelCount, levelId + 1)),
      completed,
    },
    levelCount,
  );
}

export function loadLocalProgress(levelCount: number): Progress {
  if (typeof window === "undefined") return { ...EMPTY_PROGRESS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return normalizeProgress(raw ? JSON.parse(raw) : EMPTY_PROGRESS, levelCount);
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveLocalProgress(progress: Progress): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}
