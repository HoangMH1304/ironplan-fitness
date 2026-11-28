import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AccentTheme,
  AppTab,
  TrainingGoal,
  WeightUnit,
  WorkoutMode,
} from '../types/fitness';

interface AppState {
  activeTab: AppTab;
  accentTheme: AccentTheme;
  trainingGoal: TrainingGoal;
  preferredMode: WorkoutMode;
  weeklyTargetDays: number;
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  activePlanId: string;
  nextDayIndex: number;

  setActiveTab: (tab: AppTab) => void;
  setAccentTheme: (theme: AccentTheme) => void;
  setTrainingGoal: (goal: TrainingGoal) => void;
  setPreferredMode: (mode: WorkoutMode) => void;
  setWeeklyTargetDays: (days: number) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  setDefaultRestSeconds: (sec: number) => void;
  setActivePlan: (planId: string) => void;
  setNextDayIndex: (index: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeTab: 'today',
      accentTheme: 'lime',
      trainingGoal: 'bulk',
      preferredMode: 'gym',
      weeklyTargetDays: 4,
      weightUnit: 'kg',
      defaultRestSeconds: 90,
      activePlanId: 'ppl-flexible',
      nextDayIndex: 0,

      setActiveTab: (activeTab) => set({ activeTab }),
      setAccentTheme: (accentTheme) => set({ accentTheme }),
      setTrainingGoal: (trainingGoal) => set({ trainingGoal }),
      setPreferredMode: (preferredMode) => set({ preferredMode }),
      setWeeklyTargetDays: (weeklyTargetDays) => set({ weeklyTargetDays }),
      setWeightUnit: (weightUnit) => set({ weightUnit }),
      setDefaultRestSeconds: (defaultRestSeconds) => set({ defaultRestSeconds }),
      setActivePlan: (activePlanId) => set({ activePlanId, nextDayIndex: 0 }),
      setNextDayIndex: (nextDayIndex) => set({ nextDayIndex }),
    }),
    {
      name: 'ironplan-preferences-v1',
    }
  )
);
