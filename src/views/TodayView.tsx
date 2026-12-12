import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Clock,
  Target,
  Dumbbell,
  HeartPulse,
  UserCheck,
  Sparkles,
  ChevronRight,
  Check,
  Info,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { TRAINING_GOALS } from '../constants/presets';
import { usePlans } from '../hooks/usePlans';
import { DEFAULT_PLANS } from '../data/plans';
import { MUSCLE_LABELS, getExerciseById } from '../data/exercises';
import { getExerciseThumbnailUrl } from '../data/exerciseMedia';
import { EXPERIENCE_LABELS, getComputedCoaching } from '../data/exerciseGuides';
import { getThisWeekSessions } from '../utils/workoutStats';
import { MuscleMap } from '../components/fitness/MuscleMap';
import { ExerciseDetailSheet } from '../components/fitness/ExerciseDetailSheet';
import type {
  Exercise,
  TrainingGoal,
  WorkoutDayTemplate,
  WorkoutSession,
} from '../types/fitness';

const WEEK_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

type QuickOverride = 'plan' | 'cardio' | 'bodyweight';

export function TodayView() {
  const trainingGoal = useAppStore((s) => s.trainingGoal);
  const setTrainingGoal = useAppStore((s) => s.setTrainingGoal);
  const weeklyTargetDays = useAppStore((s) => s.weeklyTargetDays);
  const nextDayIndex = useAppStore((s) => s.nextDayIndex);
  const setNextDayIndex = useAppStore((s) => s.setNextDayIndex);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const userBodyWeightKg = useAppStore((s) => s.userBodyWeightKg);
  const experienceLevel = useAppStore((s) => s.experienceLevel);
  const weightUnit = useAppStore((s) => s.weightUnit);

  const startWorkout = useWorkoutStore((s) => s.startWorkout);
  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const setMinimized = useWorkoutStore((s) => s.setMinimized);
  const lastSummary = useWorkoutStore((s) => s.lastSummary);
  const dataRevision = useAuthStore((s) => s.dataRevision);

  const { activePlan, updateDayExercises } = usePlans();

  const [quickOverride, setQuickOverride] = useState<QuickOverride>('plan');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [swapTargetIndex, setSwapTargetIndex] = useState<number | null>(null);
  const [weekSessions, setWeekSessions] = useState<WorkoutSession[]>([]);

  // Refresh this week's completed sessions whenever a workout finishes or cloud sync completes
  useEffect(() => {
    void getThisWeekSessions().then(setWeekSessions);
  }, [lastSummary, activeWorkout, dataRevision]);

  const completedWeekdayIndices = useMemo(() => {
    const set = new Set<number>();
    for (const s of weekSessions) {
      const d = new Date(s.finishedAt).getDay();
      set.add(d === 0 ? 6 : d - 1);
    }
    return set;
  }, [weekSessions]);

  const goalMeta = TRAINING_GOALS[trainingGoal];

  const currentDay: WorkoutDayTemplate = useMemo(() => {
    if (quickOverride === 'cardio') {
      const cardioPlan = DEFAULT_PLANS.find((p) => p.id === 'cardio-shred')!;
      return trainingGoal === 'cut' ? cardioPlan.days[1] : cardioPlan.days[0];
    }
    if (quickOverride === 'bodyweight') {
      const bwPlan = DEFAULT_PLANS.find((p) => p.id === 'bodyweight-calisthenics')!;
      return bwPlan.days[0];
    }
    const safeIdx = nextDayIndex % Math.max(1, activePlan.days.length);
    return activePlan.days[safeIdx] ?? activePlan.days[0];
  }, [activePlan, nextDayIndex, quickOverride, trainingGoal]);

  const jsDay = new Date().getDay();
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;

  const totalSets = currentDay.exercises.reduce((sum, e) => sum + e.targetSets, 0);

  const handleSwapExercise = async (newExerciseId: string) => {
    if (swapTargetIndex === null || quickOverride !== 'plan') return;
    const updated = currentDay.exercises.map((item, idx) =>
      idx === swapTargetIndex ? { ...item, exerciseId: newExerciseId } : item
    );
    await updateDayExercises(activePlan.id, currentDay.id, updated);
    setSwapTargetIndex(null);
  };

  const handleStartSession = async () => {
    if (activeWorkout) {
      setMinimized(false);
      return;
    }
    const planId =
      quickOverride === 'plan'
        ? activePlan.id
        : quickOverride === 'cardio'
        ? 'cardio-shred'
        : 'bodyweight-calisthenics';

    await startWorkout(planId, currentDay, {
      isPlanQueueSession: quickOverride === 'plan',
      planDaysCount: activePlan.days.length,
    });
  };

  return (
    <div className="space-y-4 py-2">
      {/* 1. Training Goal Selector */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#9A9AA6] whitespace-nowrap">
            Mục tiêu tập
          </span>
          <span className="text-[12px] text-[#9A9AA6] tabular-nums whitespace-nowrap">
            {goalMeta.repFocus} • Nghỉ {goalMeta.restFocus.replace(' giây', 's')}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(TRAINING_GOALS) as TrainingGoal[]).map((goalKey) => {
            const item = TRAINING_GOALS[goalKey];
            const active = trainingGoal === goalKey;
            return (
              <button
                key={goalKey}
                type="button"
                onClick={() => setTrainingGoal(goalKey)}
                className="relative px-2.5 py-2.5 rounded-2xl text-left transition-all active:scale-[0.97]"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                  border: active
                    ? '1px solid var(--accent-border)'
                    : '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-bold"
                    style={{ color: active ? 'var(--accent)' : '#F5F5F7' }}
                  >
                    {item.shortLabel}
                  </span>
                  {active && (
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-foreground)',
                      }}
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[#9A9AA6] mt-1 line-clamp-1">
                  {goalKey === 'bulk'
                    ? 'Tăng tạ & cơ'
                    : goalKey === 'cut'
                    ? 'Đốt mỡ giữ cơ'
                    : 'Cân bằng sức bền'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Real Weekly Rhythm Strip */}
      <section className="card-surface rounded-3xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-white">Nhịp tập tuần này</p>
            <p className="text-[13px] text-[#9A9AA6]">
              Giáo án: <strong className="text-[#E5E5EC]">{activePlan.name}</strong>
            </p>
          </div>
          <div className="text-right shrink-0">
            <span
              className="font-display text-2xl font-extrabold leading-none tabular-nums"
              style={{ color: 'var(--accent)' }}
            >
              {weekSessions.length}/{weeklyTargetDays}
            </span>
            <span className="block text-[12px] text-[#9A9AA6] whitespace-nowrap">
              buổi tuần này
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day, idx) => {
            const isToday = idx === todayIdx;
            const isDone = completedWeekdayIndices.has(idx);
            return (
              <div
                key={day}
                className="flex flex-col items-center py-2 rounded-2xl transition-colors"
                style={{
                  backgroundColor: isDone
                    ? 'var(--accent-soft)'
                    : isToday
                    ? '#1F1F29'
                    : '#18181F',
                  border:
                    isDone || isToday
                      ? '1px solid var(--accent-border)'
                      : '1px solid transparent',
                }}
              >
                <span
                  className="text-[12px] font-bold"
                  style={{ color: isDone || isToday ? 'var(--accent)' : '#9A9AA6' }}
                >
                  {day}
                </span>
                {isDone ? (
                  <span
                    className="w-4 h-4 rounded-full mt-1 flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }}
                  >
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </span>
                ) : (
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2"
                    style={{
                      backgroundColor: isToday
                        ? 'var(--accent)'
                        : 'rgba(255,255,255,0.14)',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Flexible Session Switcher */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold uppercase tracking-widest text-[#9A9AA6]">
            Chọn buổi tập hôm nay
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('plan')}
            className="text-[13px] font-semibold flex items-center gap-0.5"
            style={{ color: 'var(--accent)' }}
          >
            Đổi giáo án
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {activePlan.days.map((day, idx) => {
            const isSelected =
              quickOverride === 'plan' &&
              idx === nextDayIndex % activePlan.days.length;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => {
                  setQuickOverride('plan');
                  setNextDayIndex(idx);
                }}
                className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all active:scale-95"
                style={{
                  backgroundColor: isSelected ? 'var(--accent)' : '#141418',
                  color: isSelected ? 'var(--accent-foreground)' : '#D1D1DA',
                  border: isSelected
                    ? '1px solid transparent'
                    : '1px solid var(--border-subtle)',
                }}
              >
                <Dumbbell className="w-3 h-3" />
                {day.code}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setQuickOverride('cardio')}
            className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all active:scale-95"
            style={{
              backgroundColor:
                quickOverride === 'cardio' ? 'var(--accent)' : '#141418',
              color:
                quickOverride === 'cardio' ? 'var(--accent-foreground)' : '#9A9AA6',
              border:
                quickOverride === 'cardio'
                  ? '1px solid transparent'
                  : '1px solid var(--border-subtle)',
            }}
          >
            <HeartPulse className="w-3 h-3" />
            Cardio nhanh
          </button>

          <button
            type="button"
            onClick={() => setQuickOverride('bodyweight')}
            className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all active:scale-95"
            style={{
              backgroundColor:
                quickOverride === 'bodyweight' ? 'var(--accent)' : '#141418',
              color:
                quickOverride === 'bodyweight'
                  ? 'var(--accent-foreground)'
                  : '#9A9AA6',
              border:
                quickOverride === 'bodyweight'
                  ? '1px solid transparent'
                  : '1px solid var(--border-subtle)',
            }}
          >
            <UserCheck className="w-3 h-3" />
            Tại nhà
          </button>
        </div>
      </section>

      {/* 4. Hero Card with MuscleMap + Real Exercise List */}
      <motion.section
        key={currentDay.id}
        initial={{ opacity: 0.75, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="relative overflow-hidden rounded-3xl p-4 border"
        style={{
          background:
            'linear-gradient(155deg, #1A1A22 0%, #111116 65%, #0D0D12 100%)',
          borderColor: 'var(--accent-border)',
          boxShadow: '0 12px 36px -16px var(--accent-glow)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span
              className="inline-block px-2.5 py-1 rounded-lg font-display text-xs font-extrabold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {quickOverride === 'plan'
                ? `BUỔI TIẾP THEO • ${currentDay.code}`
                : `TẬP NHANH • ${currentDay.code}`}
            </span>

            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white mt-2.5 leading-tight">
              {currentDay.title}
            </h2>
            <p className="text-xs text-[#9A9AA6] mt-1">{currentDay.focusVi}</p>

            <div className="flex items-center gap-2 mt-2.5 text-[12px] font-medium text-[#D1D1DA] tabular-nums whitespace-nowrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#9A9AA6]" />~
                {currentDay.estimatedMinutes}p
              </span>
              <span>•</span>
              <span>{currentDay.exercises.length} bài</span>
              <span>•</span>
              <span>{totalSets} set</span>
            </div>

            <div className="flex flex-wrap gap-1 mt-3">
              {currentDay.targetMuscles.map((muscle) => (
                <span
                  key={muscle}
                  className="px-2 py-0.5 rounded-full text-[12px] font-medium bg-white/[0.06] text-[#E5E5EC] border border-white/[0.08]"
                >
                  {MUSCLE_LABELS[muscle]}
                </span>
              ))}
            </div>
          </div>

          <div className="shrink-0 bg-[#0B0B0F]/80 rounded-2xl p-2 border border-white/[0.06]">
            <MuscleMap primaryMuscles={currentDay.targetMuscles} compact />
          </div>
        </div>

        {/* Exercise Stack with Thumbnails & Tailored Weight Hints */}
        <div className="mt-4 pt-3.5 border-t border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#7D7D8A] px-0.5">
            <span>Bấm bài xem hình, setup &amp; ví dụ</span>
            <span className="tabular-nums">
              {userBodyWeightKg}kg • {EXPERIENCE_LABELS[experienceLevel].label}
            </span>
          </div>

          {currentDay.exercises.map((planned, idx) => {
            const ex = getExerciseById(planned.exerciseId);
            if (!ex) return null;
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
                key={`${planned.exerciseId}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedExercise(ex);
                  setSwapTargetIndex(quickOverride === 'plan' ? idx : null);
                }}
                className="w-full flex items-center justify-between gap-2.5 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-left active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {thumb ? (
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#0D0D11] border border-white/[0.08] shrink-0">
                      <img
                        src={thumb}
                        alt={ex.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded bg-black/75 text-[10px] font-extrabold text-white flex items-center justify-center tabular-nums">
                        {idx + 1}
                      </span>
                    </div>
                  ) : (
                    <span className="w-8 h-8 rounded-lg bg-white/[0.07] text-[13px] font-bold text-[#9A9AA6] flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#F5F5F7] truncate">
                      {ex.name}
                    </p>
                    <p className="text-[12px] text-[#8E8E9B] truncate">
                      {ex.viSubtitle}
                    </p>
                    <span
                      className="inline-block mt-1 px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums max-w-full truncate"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      {weight.shortBadge}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[12px] font-bold text-[#E5E5EC] tabular-nums whitespace-nowrap">
                    {planned.targetSets} × {planned.repRange}
                  </span>
                  {quickOverride === 'plan' ? (
                    <RefreshCw className="w-3 h-3 text-[#646470]" />
                  ) : (
                    <Info className="w-3 h-3 text-[#646470]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Real Start Workout CTA */}
        <button
          type="button"
          onClick={() => void handleStartSession()}
          className="mt-4 w-full py-3.5 px-4 rounded-2xl font-display text-lg font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-foreground)',
            boxShadow: '0 8px 24px -6px var(--accent-glow)',
          }}
        >
          <Play className="w-4 h-4 fill-current" />
          {activeWorkout ? 'Quay lại buổi đang tập' : 'Bắt đầu tập buổi này'}
        </button>
      </motion.section>

      {/* 5. Goal Tip Banner */}
      <section className="card-surface rounded-2xl p-3.5 flex items-start gap-3">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ backgroundColor: 'var(--accent-soft)' }}
        >
          <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-white flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-[#9A9AA6]" />
            Định hướng: {goalMeta.label}
          </p>
          <p className="text-[13px] text-[#9A9AA6] mt-1 leading-relaxed">
            {goalMeta.tagline}. Gợi ý:{' '}
            <strong className="text-[#E5E5EC]">{goalMeta.cardioAdvice}</strong>.
          </p>
        </div>
      </section>

      <ExerciseDetailSheet
        exercise={selectedExercise}
        onClose={() => {
          setSelectedExercise(null);
          setSwapTargetIndex(null);
        }}
        onSelectExercise={(ex) => setSelectedExercise(ex)}
        onSwapWith={
          quickOverride === 'plan' && swapTargetIndex !== null
            ? (newId) => void handleSwapExercise(newId)
            : undefined
        }
      />
    </div>
  );
}
