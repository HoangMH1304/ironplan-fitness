import { useEffect, useState, useCallback, useMemo } from 'react';
import { db } from '../db/database';
import { DEFAULT_PLANS } from '../data/plans';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import {
  deleteCustomPlanFromCloud,
  pushCustomPlanToCloud,
} from '../services/cloudSync';
import type { PlannedExercise, WorkoutPlan } from '../types/fitness';

export function usePlans() {
  const activePlanId = useAppStore((s) => s.activePlanId);
  const dataRevision = useAuthStore((s) => s.dataRevision);
  const [customOverrides, setCustomOverrides] = useState<Record<string, WorkoutPlan>>({});
  const [loading, setLoading] = useState(true);

  const loadOverrides = useCallback(async () => {
    try {
      const saved = await db.customPlans.toArray();
      const map: Record<string, WorkoutPlan> = {};
      for (const p of saved) {
        map[p.id] = p;
      }
      setCustomOverrides(map);
    } catch (err) {
      console.error('Failed to load custom plans from IndexedDB:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverrides();
  }, [loadOverrides, dataRevision]);

  const plans = useMemo<WorkoutPlan[]>(() => {
    const merged = DEFAULT_PLANS.map((plan) =>
      customOverrides[plan.id] ? { ...customOverrides[plan.id], isCustom: true } : plan
    );
    const defaultIds = new Set(DEFAULT_PLANS.map((p) => p.id));
    for (const custom of Object.values(customOverrides)) {
      if (!defaultIds.has(custom.id)) {
        merged.push({ ...custom, isCustom: true });
      }
    }
    return merged;
  }, [customOverrides]);

  const activePlan = useMemo<WorkoutPlan>(() => {
    return plans.find((p) => p.id === activePlanId) ?? plans[0];
  }, [plans, activePlanId]);

  const saveCustomPlan = useCallback(async (updatedPlan: WorkoutPlan) => {
    const record: WorkoutPlan = { ...updatedPlan, isCustom: true };
    await db.customPlans.put(record);
    setCustomOverrides((prev) => ({ ...prev, [record.id]: record }));

    const authUser = useAuthStore.getState().user;
    if (authUser) {
      void pushCustomPlanToCloud(authUser.uid, record).catch(() => {});
    }
  }, []);

  const resetPlanToDefault = useCallback(async (planId: string) => {
    await db.customPlans.delete(planId);
    setCustomOverrides((prev) => {
      const next = { ...prev };
      delete next[planId];
      return next;
    });

    const authUser = useAuthStore.getState().user;
    if (authUser) {
      void deleteCustomPlanFromCloud(authUser.uid, planId).catch(() => {});
    }
  }, []);

  const updateDayExercises = useCallback(
    async (planId: string, dayId: string, exercises: PlannedExercise[]) => {
      const targetPlan = plans.find((p) => p.id === planId);
      if (!targetPlan) return;
      const updatedPlan: WorkoutPlan = {
        ...targetPlan,
        days: targetPlan.days.map((day) =>
          day.id === dayId ? { ...day, exercises } : day
        ),
      };
      await saveCustomPlan(updatedPlan);
    },
    [plans, saveCustomPlan]
  );

  return {
    plans,
    activePlan,
    loading,
    saveCustomPlan,
    resetPlanToDefault,
    updateDayExercises,
  };
}
