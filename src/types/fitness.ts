export type TrainingGoal = 'bulk' | 'cut' | 'recomp';

export type WorkoutMode = 'gym' | 'cardio' | 'bodyweight';

export type AccentTheme = 'lime' | 'orange' | 'blue';

export type WeightUnit = 'kg' | 'lbs';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type AppTab = 'today' | 'plan' | 'library' | 'progress';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'full_body'
  | 'cardio';

export type EquipmentType =
  | 'barbell'
  | 'dumbbell'
  | 'cable'
  | 'machine'
  | 'bodyweight'
  | 'cardio_machine'
  | 'kettlebell';

export interface Exercise {
  id: string;
  name: string; // Standard English gym name (e.g., Barbell Bench Press)
  viSubtitle: string; // Concise Vietnamese subtitle
  mode: WorkoutMode;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: EquipmentType;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  formCues: string[]; // 3 concise Vietnamese technique tips
  alternatives: string[]; // IDs of quick-swap exercises
  isCardioDuration?: boolean; // True for duration/distance based exercises
}

export interface PlannedExercise {
  exerciseId: string;
  targetSets: number;
  repRange: string; // e.g. "8-10" or "30s" or "15 phút"
  restSeconds: number;
  note?: string;
}

export interface WorkoutDayTemplate {
  id: string;
  code: string; // e.g., "PUSH", "PULL", "LEGS", "HIIT", "BW-A"
  title: string;
  focusVi: string;
  mode: WorkoutMode;
  estimatedMinutes: number;
  targetMuscles: MuscleGroup[];
  exercises: PlannedExercise[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  recommendedDaysPerWeek: string; // e.g., "3–6 buổi/tuần"
  suitableGoals: TrainingGoal[];
  modes: WorkoutMode[];
  days: WorkoutDayTemplate[]; // Rotating queue — not locked to Mon-Sun!
  isCustom?: boolean;
}

export interface SetLog {
  id: string;
  setNumber: number;
  type: 'warmup' | 'working' | 'drop';
  weight: number;
  reps: number;
  durationSeconds?: number;
  completed: boolean;
}

export interface ExerciseSessionLog {
  exerciseId: string;
  sets: SetLog[];
  note?: string;
}

export interface WorkoutSession {
  id: string;
  planId: string;
  dayTemplateId: string;
  dayTitle: string;
  mode: WorkoutMode;
  startedAt: number;
  finishedAt: number;
  durationSeconds: number;
  totalVolume: number;
  exercises: ExerciseSessionLog[];
  personalRecordsCount: number;
}
