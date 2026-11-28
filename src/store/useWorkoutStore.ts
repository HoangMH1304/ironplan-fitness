import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '../db/database';
import { getExerciseById } from '../data/exercises';
import {
  calculateSessionVolume,
  detectPersonalRecords,
  getExerciseHistoryMap,
  type PRRecord,
} from '../utils/workoutStats';
import { playSetCompleteTick, primeAudio } from '../utils/sound';
import { useAppStore } from './useAppStore';
import { useAuthStore } from './useAuthStore';
import { pushPreferencesToCloud, pushSessionToCloud } from '../services/cloudSync';
import type {
  Exercise,
  SetLog,
  WorkoutDayTemplate,
  WorkoutMode,
  WorkoutSession,
} from '../types/fitness';

export interface ActiveSetLog extends SetLog {
  prevLabel?: string; // e.g. "60×10"
}

export interface ActiveExerciseItem {
  id: string; // unique instance id within session
  exerciseId: string;
  repRange: string;
  restSeconds: number;
  note: string;
  sets: ActiveSetLog[];
}

export interface ActiveWorkoutState {
  id: string;
  planId: string;
  dayTemplateId: string;
  dayCode: string;
  dayTitle: string;
  mode: WorkoutMode;
  isPlanQueueSession: boolean;
  planDaysCount: number;
  startedAt: number;
  exercises: ActiveExerciseItem[];
}

export interface RestTimerState {
  endTime: number | null;
  totalSeconds: number;
  exerciseName: string;
  finishedFlash: boolean;
}

export interface CompletedWorkoutSummary {
  session: WorkoutSession;
  prs: PRRecord[];
  completedSetsCount: number;
}

interface WorkoutStoreState {
  activeWorkout: ActiveWorkoutState | null;
  isMinimized: boolean;
  restTimer: RestTimerState;
  lastSummary: CompletedWorkoutSummary | null;

  startWorkout: (
    planId: string,
    day: WorkoutDayTemplate,
    options?: { isPlanQueueSession?: boolean; planDaysCount?: number }
  ) => Promise<void>;
  setMinimized: (minimized: boolean) => void;
  updateSet: (
    exerciseInstanceId: string,
    setId: string,
    patch: Partial<Pick<ActiveSetLog, 'weight' | 'reps' | 'durationSeconds' | 'type'>>
  ) => void;
  toggleSetCompleted: (exerciseInstanceId: string, setId: string) => void;
  addSet: (exerciseInstanceId: string) => void;
  removeSet: (exerciseInstanceId: string, setId: string) => void;
  swapExerciseInWorkout: (exerciseInstanceId: string, newExerciseId: string) => Promise<void>;
  addExerciseToWorkout: (exercise: Exercise) => Promise<void>;
  removeExerciseFromWorkout: (exerciseInstanceId: string) => void;
  updateExerciseRest: (exerciseInstanceId: string, restSeconds: number) => void;
  updateExerciseNote: (exerciseInstanceId: string, note: string) => void;

  startRestTimer: (seconds: number, exerciseName: string) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  clearRestTimer: () => void;
  markRestTimerFinished: () => void;

  finishWorkout: () => Promise<CompletedWorkoutSummary | null>;
  cancelWorkout: () => void;
  clearSummary: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function parseDefaultReps(repRange: string): number {
  const match = repRange.match(/\d+/);
  return match ? Number(match[0]) : 10;
}

export const useWorkoutStore = create<WorkoutStoreState>()(
  persist(
    (set, get) => ({
      activeWorkout: null,
      isMinimized: false,
      restTimer: {
        endTime: null,
        totalSeconds: 0,
        exerciseName: '',
        finishedFlash: false,
      },
      lastSummary: null,

      startWorkout: async (planId, day, options) => {
        primeAudio();
        const exerciseIds = day.exercises.map((e) => e.exerciseId);
        const historyMap = await getExerciseHistoryMap(exerciseIds);

        const activeExercises: ActiveExerciseItem[] = day.exercises.map((planned) => {
          const exMeta = getExerciseById(planned.exerciseId);
          const prev = historyMap[planned.exerciseId];
          const defaultReps = parseDefaultReps(planned.repRange);
          const isDuration = Boolean(exMeta?.isCardioDuration);

          const sets: ActiveSetLog[] = Array.from({ length: planned.targetSets }, (_, i) => {
            const prevSet = prev?.sets[i] ?? prev?.sets[prev.sets.length - 1];
            const prevLabel = prevSet
              ? isDuration
                ? `${prevSet.durationSeconds ?? prevSet.reps}s`
                : prevSet.weight > 0
                ? `${prevSet.weight}×${prevSet.reps}`
                : `${prevSet.reps} reps`
              : undefined;

            return {
              id: makeId('set'),
              setNumber: i + 1,
              type: 'working',
              weight: prevSet?.weight ?? 0,
              reps: prevSet?.reps ?? (isDuration ? 1 : defaultReps),
              durationSeconds: isDuration
                ? prevSet?.durationSeconds ?? (planned.repRange.includes('phút') ? defaultReps * 60 : defaultReps)
                : undefined,
              completed: false,
              prevLabel,
            };
          });

          return {
            id: makeId('ex'),
            exerciseId: planned.exerciseId,
            repRange: planned.repRange,
            restSeconds: planned.restSeconds,
            note: planned.note ?? '',
            sets,
          };
        });

        set({
          activeWorkout: {
            id: makeId('session'),
            planId,
            dayTemplateId: day.id,
            dayCode: day.code,
            dayTitle: day.title,
            mode: day.mode,
            isPlanQueueSession: options?.isPlanQueueSession ?? true,
            planDaysCount: options?.planDaysCount ?? 1,
            startedAt: Date.now(),
            exercises: activeExercises,
          },
          isMinimized: false,
          restTimer: {
            endTime: null,
            totalSeconds: 0,
            exerciseName: '',
            finishedFlash: false,
          },
          lastSummary: null,
        });
      },

      setMinimized: (isMinimized) => set({ isMinimized }),

      updateSet: (exerciseInstanceId, setId, patch) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) =>
              ex.id === exerciseInstanceId
                ? {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId ? { ...s, ...patch } : s
                    ),
                  }
                : ex
            ),
          },
        });
      },

      toggleSetCompleted: (exerciseInstanceId, setId) => {
        primeAudio();
        const current = get().activeWorkout;
        if (!current) return;

        let justCompleted = false;
        let restSec = 90;
        let exName = '';

        const nextExercises = current.exercises.map((ex) => {
          if (ex.id !== exerciseInstanceId) return ex;
          restSec = ex.restSeconds;
          exName = getExerciseById(ex.exerciseId)?.name ?? 'Bài tập';
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const nextCompleted = !s.completed;
              if (nextCompleted) justCompleted = true;
              return { ...s, completed: nextCompleted };
            }),
          };
        });

        set({
          activeWorkout: {
            ...current,
            exercises: nextExercises,
          },
        });

        if (justCompleted) {
          playSetCompleteTick();
          if (restSec > 0) {
            get().startRestTimer(restSec, exName);
          }
        }
      },

      addSet: (exerciseInstanceId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseInstanceId) return ex;
              const last = ex.sets[ex.sets.length - 1];
              const newSet: ActiveSetLog = {
                id: makeId('set'),
                setNumber: ex.sets.length + 1,
                type: 'working',
                weight: last?.weight ?? 0,
                reps: last?.reps ?? 10,
                durationSeconds: last?.durationSeconds,
                completed: false,
              };
              return { ...ex, sets: [...ex.sets, newSet] };
            }),
          },
        });
      },

      removeSet: (exerciseInstanceId, setId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseInstanceId || ex.sets.length <= 1) return ex;
              const remaining = ex.sets
                .filter((s) => s.id !== setId)
                .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
              return { ...ex, sets: remaining };
            }),
          },
        });
      },

      swapExerciseInWorkout: async (exerciseInstanceId, newExerciseId) => {
        const current = get().activeWorkout;
        if (!current) return;
        const historyMap = await getExerciseHistoryMap([newExerciseId]);
        const prev = historyMap[newExerciseId];
        const exMeta = getExerciseById(newExerciseId);
        const isDuration = Boolean(exMeta?.isCardioDuration);

        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseInstanceId) return ex;
              return {
                ...ex,
                exerciseId: newExerciseId,
                sets: ex.sets.map((s, idx) => {
                  const prevSet = prev?.sets[idx] ?? prev?.sets[prev.sets.length - 1];
                  return {
                    ...s,
                    weight: prevSet?.weight ?? (isDuration ? 0 : s.weight),
                    reps: prevSet?.reps ?? s.reps,
                    durationSeconds: isDuration
                      ? prevSet?.durationSeconds ?? 60
                      : undefined,
                    prevLabel: prevSet
                      ? isDuration
                        ? `${prevSet.durationSeconds ?? 60}s`
                        : prevSet.weight > 0
                        ? `${prevSet.weight}×${prevSet.reps}`
                        : `${prevSet.reps} reps`
                      : undefined,
                  };
                }),
              };
            }),
          },
        });
      },

      addExerciseToWorkout: async (exercise) => {
        const current = get().activeWorkout;
        if (!current) return;
        const historyMap = await getExerciseHistoryMap([exercise.id]);
        const prev = historyMap[exercise.id];
        const isDuration = Boolean(exercise.isCardioDuration);
        const defaultRest = useAppStore.getState().defaultRestSeconds;

        const setsCount = isDuration ? 1 : 3;
        const sets: ActiveSetLog[] = Array.from({ length: setsCount }, (_, i) => {
          const prevSet = prev?.sets[i] ?? prev?.sets[prev.sets.length - 1];
          return {
            id: makeId('set'),
            setNumber: i + 1,
            type: 'working',
            weight: prevSet?.weight ?? 0,
            reps: prevSet?.reps ?? (isDuration ? 1 : 10),
            durationSeconds: isDuration ? prevSet?.durationSeconds ?? 600 : undefined,
            completed: false,
            prevLabel: prevSet
              ? isDuration
                ? `${prevSet.durationSeconds ?? 600}s`
                : prevSet.weight > 0
                ? `${prevSet.weight}×${prevSet.reps}`
                : `${prevSet.reps} reps`
              : undefined,
          };
        });

        set({
          activeWorkout: {
            ...current,
            exercises: [
              ...current.exercises,
              {
                id: makeId('ex'),
                exerciseId: exercise.id,
                repRange: isDuration ? '10 phút' : '8–12',
                restSeconds: exercise.mode === 'cardio' ? 45 : defaultRest,
                note: '',
                sets,
              },
            ],
          },
        });
      },

      removeExerciseFromWorkout: (exerciseInstanceId) => {
        const current = get().activeWorkout;
        if (!current || current.exercises.length <= 1) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.filter((e) => e.id !== exerciseInstanceId),
          },
        });
      },

      updateExerciseRest: (exerciseInstanceId, restSeconds) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((e) =>
              e.id === exerciseInstanceId ? { ...e, restSeconds } : e
            ),
          },
        });
      },

      updateExerciseNote: (exerciseInstanceId, note) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((e) =>
              e.id === exerciseInstanceId ? { ...e, note } : e
            ),
          },
        });
      },

      startRestTimer: (seconds, exerciseName) => {
        set({
          restTimer: {
            endTime: Date.now() + seconds * 1000,
            totalSeconds: seconds,
            exerciseName,
            finishedFlash: false,
          },
        });
      },

      adjustRestTimer: (deltaSeconds) => {
        const { restTimer } = get();
        if (!restTimer.endTime) return;
        const nextEnd = Math.max(Date.now() + 1000, restTimer.endTime + deltaSeconds * 1000);
        const nextTotal = Math.max(
          restTimer.totalSeconds + (deltaSeconds > 0 ? deltaSeconds : 0),
          Math.ceil((nextEnd - Date.now()) / 1000)
        );
        set({
          restTimer: {
            ...restTimer,
            endTime: nextEnd,
            totalSeconds: nextTotal,
            finishedFlash: false,
          },
        });
      },

      clearRestTimer: () => {
        set({
          restTimer: {
            endTime: null,
            totalSeconds: 0,
            exerciseName: '',
            finishedFlash: false,
          },
        });
      },

      markRestTimerFinished: () => {
        set((state) => ({
          restTimer: {
            ...state.restTimer,
            endTime: null,
            finishedFlash: true,
          },
        }));
      },

      finishWorkout: async () => {
        const current = get().activeWorkout;
        if (!current) return null;

        const finishedAt = Date.now();
        const durationSeconds = Math.max(
          1,
          Math.round((finishedAt - current.startedAt) / 1000)
        );

        const exerciseLogs = current.exercises.map((ex) => ({
          exerciseId: ex.exerciseId,
          note: ex.note || undefined,
          sets: ex.sets.map(({ prevLabel: _prev, ...rest }) => rest),
        }));

        const completedSetsCount = exerciseLogs.reduce(
          (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
          0
        );

        const totalVolume = calculateSessionVolume(exerciseLogs);
        const prs = await detectPersonalRecords(exerciseLogs);

        const session: WorkoutSession = {
          id: current.id,
          planId: current.planId,
          dayTemplateId: current.dayTemplateId,
          dayTitle: current.dayTitle,
          mode: current.mode,
          startedAt: current.startedAt,
          finishedAt,
          durationSeconds,
          totalVolume,
          exercises: exerciseLogs,
          personalRecordsCount: prs.length,
        };

        await db.sessions.put(session);

        // Auto-advance the rotating queue in useAppStore when completing a plan day
        if (current.isPlanQueueSession && current.planDaysCount > 0) {
          const appState = useAppStore.getState();
          appState.setNextDayIndex((appState.nextDayIndex + 1) % current.planDaysCount);
        }

        // Background push to Firebase Firestore if signed in
        const authUser = useAuthStore.getState().user;
        if (authUser) {
          void Promise.all([
            pushSessionToCloud(authUser.uid, session),
            pushPreferencesToCloud(authUser.uid),
          ]).catch(() => {
            // Stays safely in IndexedDB and will sync automatically when back online
          });
        }
        useAuthStore.getState().bumpDataRevision();

        const summary: CompletedWorkoutSummary = {
          session,
          prs,
          completedSetsCount,
        };

        set({
          activeWorkout: null,
          isMinimized: false,
          restTimer: {
            endTime: null,
            totalSeconds: 0,
            exerciseName: '',
            finishedFlash: false,
          },
          lastSummary: summary,
        });

        return summary;
      },

      cancelWorkout: () => {
        set({
          activeWorkout: null,
          isMinimized: false,
          restTimer: {
            endTime: null,
            totalSeconds: 0,
            exerciseName: '',
            finishedFlash: false,
          },
        });
      },

      clearSummary: () => set({ lastSummary: null }),
    }),
    {
      name: 'ironplan-active-workout-v1',
      partialize: (state) => ({
        activeWorkout: state.activeWorkout,
        isMinimized: state.isMinimized,
        restTimer: state.restTimer,
      }),
    }
  )
);
