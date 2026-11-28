import Dexie, { type Table } from 'dexie';
import type { WorkoutPlan, WorkoutSession } from '../types/fitness';

export interface BodyWeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

class IronPlanDB extends Dexie {
  customPlans!: Table<WorkoutPlan, string>;
  sessions!: Table<WorkoutSession, string>;
  bodyWeights!: Table<BodyWeightEntry, string>;

  constructor() {
    super('ironplan_fitness_db');
    this.version(1).stores({
      customPlans: 'id, name',
      sessions: 'id, planId, dayTemplateId, mode, finishedAt',
      bodyWeights: 'id, date',
    });
  }
}

export const db = new IronPlanDB();
