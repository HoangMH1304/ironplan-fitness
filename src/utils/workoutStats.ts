import { db } from '../db/database';
import type { ExerciseSessionLog, SetLog, WorkoutSession } from '../types/fitness';

/** Epley estimated 1RM formula */
export function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export function calculateSessionVolume(exercises: ExerciseSessionLog[]): number {
  let total = 0;
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed && set.type !== 'warmup' && set.weight > 0 && set.reps > 0) {
        total += set.weight * set.reps;
      }
    }
  }
  return Math.round(total);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export interface PreviousExerciseData {
  sets: { weight: number; reps: number; durationSeconds?: number }[];
  best1RM: number;
  bestWeight: number;
}

/**
 * Fetches latest previous sets + historical best 1RM for a list of exercise IDs
 * directly from IndexedDB so Active Workout can display "Lần trước" & detect PRs.
 */
export async function getExerciseHistoryMap(
  exerciseIds: string[]
): Promise<Record<string, PreviousExerciseData>> {
  const targetSet = new Set(exerciseIds);
  const allSessions = await db.sessions.orderBy('finishedAt').reverse().toArray();
  const result: Record<string, PreviousExerciseData> = {};

  for (const session of allSessions) {
    for (const exLog of session.exercises) {
      if (!targetSet.has(exLog.exerciseId)) continue;
      const completedWorking = exLog.sets.filter((s) => s.completed);
      if (completedWorking.length === 0) continue;

      if (!result[exLog.exerciseId]) {
        result[exLog.exerciseId] = {
          sets: completedWorking.map((s) => ({
            weight: s.weight,
            reps: s.reps,
            durationSeconds: s.durationSeconds,
          })),
          best1RM: 0,
          bestWeight: 0,
        };
      }

      for (const s of completedWorking) {
        if (s.type === 'warmup') continue;
        const e1rm = estimate1RM(s.weight, s.reps);
        if (e1rm > result[exLog.exerciseId].best1RM) {
          result[exLog.exerciseId].best1RM = e1rm;
        }
        if (s.weight > result[exLog.exerciseId].bestWeight) {
          result[exLog.exerciseId].bestWeight = s.weight;
        }
      }
    }
  }

  return result;
}

export interface PRRecord {
  exerciseId: string;
  weight: number;
  reps: number;
  estimated1RM: number;
}

/** Detect new PRs in the current session compared against previous history */
export async function detectPersonalRecords(
  exercises: ExerciseSessionLog[]
): Promise<PRRecord[]> {
  const ids = exercises.map((e) => e.exerciseId);
  const history = await getExerciseHistoryMap(ids);
  const prs: PRRecord[] = [];

  for (const ex of exercises) {
    const prev = history[ex.exerciseId];
    // Only celebrate PRs when there is at least 1 weighted working set
    let sessionBestSet: SetLog | null = null;
    let sessionBest1RM = 0;

    for (const set of ex.sets) {
      if (!set.completed || set.type === 'warmup' || set.weight <= 0 || set.reps <= 0) {
        continue;
      }
      const val = estimate1RM(set.weight, set.reps);
      if (val > sessionBest1RM) {
        sessionBest1RM = val;
        sessionBestSet = set;
      }
    }

    if (sessionBestSet && (!prev || sessionBest1RM > prev.best1RM)) {
      prs.push({
        exerciseId: ex.exerciseId,
        weight: sessionBestSet.weight,
        reps: sessionBestSet.reps,
        estimated1RM: sessionBest1RM,
      });
    }
  }

  return prs;
}

/** Return start of current week (Monday 00:00:00 local time) in ms */
export function getStartOfCurrentWeekMs(): number {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon...
  const diffToMon = day === 0 ? 6 : day - 1;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - diffToMon,
    0,
    0,
    0,
    0
  );
  return monday.getTime();
}

export async function getThisWeekSessions(): Promise<WorkoutSession[]> {
  const weekStart = getStartOfCurrentWeekMs();
  return db.sessions.where('finishedAt').aboveOrEqual(weekStart).toArray();
}
