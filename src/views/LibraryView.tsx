import { useMemo, useState } from 'react';
import { ChevronRight, Dumbbell, Search, X } from 'lucide-react';
import {
  EQUIPMENT_LABELS,
  EXERCISES,
  MODE_LABELS,
  MUSCLE_LABELS,
} from '../data/exercises';
import { getExerciseThumbnailUrl } from '../data/exerciseMedia';
import { getComputedCoaching } from '../data/exerciseGuides';
import { useAppStore } from '../store/useAppStore';
import { ExerciseDetailSheet } from '../components/fitness/ExerciseDetailSheet';
import type { Exercise, MuscleGroup, WorkoutMode } from '../types/fitness';

const MUSCLE_FILTERS: { id: MuscleGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả cơ' },
  { id: 'chest', label: 'Ngực' },
  { id: 'back', label: 'Lưng xô' },
  { id: 'shoulders', label: 'Vai' },
  { id: 'biceps', label: 'Tay trước' },
  { id: 'triceps', label: 'Tay sau' },
  { id: 'quads', label: 'Đùi trước' },
  { id: 'hamstrings', label: 'Đùi sau' },
  { id: 'glutes', label: 'Mông' },
  { id: 'abs', label: 'Bụng / Core' },
  { id: 'cardio', label: 'Tim mạch' },
];

export function LibraryView() {
  const userBodyWeightKg = useAppStore((s) => s.userBodyWeightKg);
  const experienceLevel = useAppStore((s) => s.experienceLevel);
  const trainingGoal = useAppStore((s) => s.trainingGoal);
  const weightUnit = useAppStore((s) => s.weightUnit);

  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<WorkoutMode | 'all'>('all');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (modeFilter !== 'all' && ex.mode !== modeFilter) return false;
      if (
        muscleFilter !== 'all' &&
        !ex.primaryMuscles.includes(muscleFilter) &&
        !ex.secondaryMuscles.includes(muscleFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.viSubtitle.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => MUSCLE_LABELS[m].toLowerCase().includes(q)) ||
        EQUIPMENT_LABELS[ex.equipment].toLowerCase().includes(q)
      );
    });
  }, [query, modeFilter, muscleFilter]);

  return (
    <div className="space-y-3.5 py-2">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
            Kho Bài Tập
          </h2>
          <p className="text-xs text-[#9A9AA6]">
            Tên chuẩn tiếng Anh + kỹ thuật &amp; bản đồ cơ tiếng Việt
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-[#141418] border border-white/[0.08] text-[13px] font-bold text-[#D1D1DA] tabular-nums">
          {filtered.length}/{EXERCISES.length} bài
        </span>
      </div>

      {/* Live Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#646470] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm Bench Press, Lat Pulldown, Xà, HIIT, Ngực..."
          className="w-full pl-10 pr-9 py-3 rounded-2xl bg-[#141418] border border-white/[0.08] text-xs text-white placeholder:text-[#646470] focus:outline-none focus:border-[var(--accent)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Xóa tìm kiếm"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full bg-white/10 text-[#D1D1DA]"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-4 gap-1.5">
        {(['all', 'gym', 'cardio', 'bodyweight'] as const).map((m) => {
          const active = modeFilter === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className="py-2 rounded-xl text-[13px] font-bold transition-colors active:scale-95"
              style={{
                backgroundColor: active ? 'var(--accent)' : '#141418',
                color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                border: active ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {m === 'all' ? 'Tất cả' : MODE_LABELS[m]}
            </button>
          );
        })}
      </div>

      {/* Muscle Group Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {MUSCLE_FILTERS.map((pill) => {
          const active = muscleFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setMuscleFilter(pill.id)}
              className="px-3 py-1.5 rounded-full text-[13px] font-semibold shrink-0 transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : '#141418',
                color: active ? 'var(--accent)' : '#9A9AA6',
                border: active
                  ? '1px solid var(--accent-border)'
                  : '1px solid var(--border-subtle)',
              }}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Exercise List */}
      <div className="space-y-2">
        {filtered.map((ex) => {
          const thumb = getExerciseThumbnailUrl(ex.id);
          const { weight } = getComputedCoaching(
            ex,
            userBodyWeightKg,
            experienceLevel,
            trainingGoal,
            weightUnit
          );
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedExercise(ex)}
              className="w-full card-surface rounded-2xl p-3 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition-transform"
            >
              {thumb && (
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0D0D11] border border-white/[0.08] shrink-0">
                  <img
                    src={thumb}
                    alt={ex.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className="px-1.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    {MODE_LABELS[ex.mode]}
                  </span>
                  <span className="text-[12px] text-[#7D7D8A] truncate">
                    {EQUIPMENT_LABELS[ex.equipment]}
                  </span>
                </div>

                <h3 className="text-xs font-bold text-white truncate">{ex.name}</h3>
                <p className="text-[13px] text-[#9A9AA6] truncate mt-0.5">
                  {ex.viSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    {weight.shortBadge}
                  </span>
                  {ex.primaryMuscles.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-[#E5E5EC]"
                    >
                      {MUSCLE_LABELS[m]}
                    </span>
                  ))}
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#646470] shrink-0" />
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="card-surface rounded-3xl p-8 text-center space-y-2">
            <Dumbbell className="w-7 h-7 text-[#646470] mx-auto" />
            <p className="text-xs font-semibold text-white">
              Không tìm thấy bài tập nào
            </p>
            <p className="text-[13px] text-[#9A9AA6]">
              Thử xóa bộ lọc hoặc tìm từ khóa khác như Bench, Squat, Xà, HIIT...
            </p>
          </div>
        )}
      </div>

      {/* Exercise Detail Bottom Sheet */}
      <ExerciseDetailSheet
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
        onSelectExercise={(ex) => setSelectedExercise(ex)}
      />
    </div>
  );
}
