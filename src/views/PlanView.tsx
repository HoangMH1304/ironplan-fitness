import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarRange,
  Check,
  ChevronRight,
  Clock,
  Layers,
  Minus,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { TRAINING_GOALS } from '../constants/presets';
import { usePlans } from '../hooks/usePlans';
import { isPlanRecommended } from '../data/plans';
import {
  MODE_LABELS,
  MUSCLE_LABELS,
  getExerciseById,
} from '../data/exercises';
import { MuscleMap } from '../components/fitness/MuscleMap';
import { ExerciseDetailSheet } from '../components/fitness/ExerciseDetailSheet';
import { ExercisePickerSheet } from '../components/fitness/ExercisePickerSheet';
import type { Exercise, WorkoutMode, WorkoutPlan } from '../types/fitness';

type PlanFilter = 'all' | 'recommended' | WorkoutMode;

export function PlanView() {
  const trainingGoal = useAppStore((s) => s.trainingGoal);
  const weeklyTargetDays = useAppStore((s) => s.weeklyTargetDays);
  const setWeeklyTargetDays = useAppStore((s) => s.setWeeklyTargetDays);
  const activePlanId = useAppStore((s) => s.activePlanId);
  const setActivePlan = useAppStore((s) => s.setActivePlan);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const startWorkout = useWorkoutStore((s) => s.startWorkout);
  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const setMinimized = useWorkoutStore((s) => s.setMinimized);

  const { plans, updateDayExercises, resetPlanToDefault } = usePlans();

  const [filter, setFilter] = useState<PlanFilter>('all');
  const [inspectingPlanId, setInspectingPlanId] = useState<string | null>(null);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [editing, setEditing] = useState(false);

  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [swapExIdx, setSwapExIdx] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const inspectingPlan: WorkoutPlan | null = useMemo(
    () => plans.find((p) => p.id === inspectingPlanId) ?? null,
    [plans, inspectingPlanId]
  );

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      if (filter === 'all') return true;
      if (filter === 'recommended') {
        return isPlanRecommended(plan, trainingGoal, weeklyTargetDays);
      }
      return plan.modes.includes(filter);
    });
  }, [plans, filter, trainingGoal, weeklyTargetDays]);

  // =================== PLAN DETAIL & EDITOR SUBVIEW ===================
  if (inspectingPlan) {
    const safeDayIdx = Math.min(selectedDayIdx, inspectingPlan.days.length - 1);
    const activeDay = inspectingPlan.days[safeDayIdx];
    const isCurrentActive = inspectingPlan.id === activePlanId;

    const handleChangeSets = async (exIdx: number, delta: number) => {
      const next = activeDay.exercises.map((item, idx) =>
        idx === exIdx
          ? { ...item, targetSets: Math.max(1, Math.min(10, item.targetSets + delta)) }
          : item
      );
      await updateDayExercises(inspectingPlan.id, activeDay.id, next);
    };

    const handleChangeRest = async (exIdx: number) => {
      const steps = [45, 60, 75, 90, 120, 150];
      const next = activeDay.exercises.map((item, idx) => {
        if (idx !== exIdx) return item;
        const pos = steps.indexOf(item.restSeconds);
        const nextRest = steps[(pos + 1) % steps.length];
        return { ...item, restSeconds: nextRest };
      });
      await updateDayExercises(inspectingPlan.id, activeDay.id, next);
    };

    const handleMove = async (exIdx: number, dir: -1 | 1) => {
      const target = exIdx + dir;
      if (target < 0 || target >= activeDay.exercises.length) return;
      const copy = [...activeDay.exercises];
      [copy[exIdx], copy[target]] = [copy[target], copy[exIdx]];
      await updateDayExercises(inspectingPlan.id, activeDay.id, copy);
    };

    const handleRemove = async (exIdx: number) => {
      if (activeDay.exercises.length <= 1) return;
      const next = activeDay.exercises.filter((_, idx) => idx !== exIdx);
      await updateDayExercises(inspectingPlan.id, activeDay.id, next);
    };

    const handleAddExercise = async (ex: Exercise) => {
      const next = [
        ...activeDay.exercises,
        {
          exerciseId: ex.id,
          targetSets: ex.isCardioDuration ? 1 : 3,
          repRange: ex.isCardioDuration ? '15 phút' : '8–12',
          restSeconds: ex.mode === 'cardio' ? 45 : 90,
        },
      ];
      await updateDayExercises(inspectingPlan.id, activeDay.id, next);
    };

    const handleSwapExercise = async (newId: string) => {
      if (swapExIdx === null) return;
      const next = activeDay.exercises.map((item, idx) =>
        idx === swapExIdx ? { ...item, exerciseId: newId } : item
      );
      await updateDayExercises(inspectingPlan.id, activeDay.id, next);
      setSwapExIdx(null);
    };

    return (
      <div className="space-y-4 py-2">
        {/* Back Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setInspectingPlanId(null);
              setEditing(false);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#D1D1DA] active:opacity-70"
          >
            <ArrowLeft className="w-4 h-4" />
            Tất cả giáo án
          </button>

          <div className="flex items-center gap-2">
            {inspectingPlan.isCustom && (
              <button
                type="button"
                onClick={() => void resetPlanToDefault(inspectingPlan.id)}
                className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] text-[11px] font-semibold text-[#9A9AA6] flex items-center gap-1 active:scale-95"
              >
                <RotateCcw className="w-3 h-3" />
                Mặc định
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors"
              style={{
                backgroundColor: editing ? 'var(--accent)' : '#1C1C22',
                color: editing ? 'var(--accent-foreground)' : '#F5F5F7',
              }}
            >
              {editing ? 'Xong' : 'Chỉnh bài'}
            </button>
          </div>
        </div>

        {/* Plan Overview Card */}
        <div className="card-surface rounded-3xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white leading-tight">
                {inspectingPlan.name}
              </h2>
              <p className="text-[11px] text-[#9A9AA6] mt-1 leading-relaxed">
                {inspectingPlan.description}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-[#D1D1DA] font-medium">
              {inspectingPlan.days.length} buổi xoay vòng • {inspectingPlan.recommendedDaysPerWeek}
            </span>
            {isCurrentActive ? (
              <span
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                <Check className="w-3.5 h-3.5" />
                Đang áp dụng
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActivePlan(inspectingPlan.id);
                  setActiveTab('today');
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold active:scale-95 transition-transform"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                Dùng giáo án này
              </button>
            )}
          </div>
        </div>

        {/* Day Switcher Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {inspectingPlan.days.map((day, idx) => {
            const active = idx === safeDayIdx;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setSelectedDayIdx(idx)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all active:scale-95"
                style={{
                  backgroundColor: active ? 'var(--accent)' : '#141418',
                  color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                  border: active
                    ? '1px solid transparent'
                    : '1px solid var(--border-subtle)',
                }}
              >
                {day.code}
              </button>
            );
          })}
        </div>

        {/* Selected Day Details + Muscle Map */}
        <div className="card-surface rounded-3xl p-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-extrabold uppercase text-white">
                {activeDay.title}
              </h3>
              <p className="text-xs text-[#9A9AA6] mt-0.5">{activeDay.focusVi}</p>
              <div className="flex flex-wrap gap-1 mt-2.5">
                {activeDay.targetMuscles.map((m) => (
                  <span
                    key={m}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.06] text-[#E5E5EC]"
                  >
                    {MUSCLE_LABELS[m]}
                  </span>
                ))}
              </div>
            </div>
            <div className="shrink-0 bg-[#0B0B0F] rounded-2xl p-2 border border-white/[0.06]">
              <MuscleMap primaryMuscles={activeDay.targetMuscles} compact />
            </div>
          </div>

          {/* Exercise List (View or Edit Mode) */}
          <div className="space-y-2 pt-2 border-t border-white/[0.08]">
            {activeDay.exercises.map((planned, idx) => {
              const ex = getExerciseById(planned.exerciseId);
              if (!ex) return null;

              return (
                <div
                  key={`${planned.exerciseId}-${idx}`}
                  className="p-3 rounded-2xl bg-[#1A1A21] border border-white/[0.06] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailExercise(ex);
                        setSwapExIdx(idx);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-xs font-bold text-white truncate">
                        {idx + 1}. {ex.name}
                      </p>
                      <p className="text-[11px] text-[#9A9AA6] truncate">
                        {ex.viSubtitle}
                      </p>
                    </button>

                    {!editing ? (
                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-white tabular-nums block">
                          {planned.targetSets} × {planned.repRange}
                        </span>
                        <span className="text-[10px] text-[#7D7D8A] flex items-center justify-end gap-0.5 tabular-nums">
                          <Clock className="w-2.5 h-2.5" />
                          {planned.restSeconds}s
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleMove(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Lên"
                          className="p-1.5 rounded-lg bg-white/[0.06] text-[#D1D1DA] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleMove(idx, 1)}
                          disabled={idx === activeDay.exercises.length - 1}
                          aria-label="Xuống"
                          className="p-1.5 rounded-lg bg-white/[0.06] text-[#D1D1DA] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemove(idx)}
                          disabled={activeDay.exercises.length <= 1}
                          aria-label="Xóa"
                          className="p-1.5 rounded-lg bg-red-500/15 text-red-400 disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {editing && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#9A9AA6]">Set:</span>
                        <button
                          type="button"
                          onClick={() => void handleChangeSets(idx, -1)}
                          className="w-6 h-6 rounded-lg bg-white/[0.08] flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-white w-5 text-center tabular-nums">
                          {planned.targetSets}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleChangeSets(idx, 1)}
                          className="w-6 h-6 rounded-lg bg-white/[0.08] flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleChangeRest(idx)}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.07] text-[#E5E5EC] font-semibold tabular-nums"
                      >
                        Nghỉ {planned.restSeconds}s
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDetailExercise(ex);
                          setSwapExIdx(idx);
                        }}
                        className="px-2.5 py-1 rounded-lg flex items-center gap-1 font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        <RefreshCw className="w-3 h-3" />
                        Đổi bài
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {editing && (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full py-3 rounded-2xl border border-dashed border-white/20 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                style={{ color: 'var(--accent)' }}
              >
                <Plus className="w-4 h-4" />
                Thêm bài tập từ kho 67 bài
              </button>
            )}

            {!editing && (
              <button
                type="button"
                onClick={() => {
                  if (activeWorkout) {
                    setMinimized(false);
                    return;
                  }
                  void startWorkout(inspectingPlan.id, activeDay, {
                    isPlanQueueSession: inspectingPlan.id === activePlanId,
                    planDaysCount: inspectingPlan.days.length,
                  });
                }}
                className="w-full mt-2 py-3 rounded-2xl font-display text-base font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                {activeWorkout ? 'Quay lại buổi đang tập' : `Tập buổi ${activeDay.code} ngay`}
              </button>
            )}
          </div>
        </div>

        <ExerciseDetailSheet
          exercise={detailExercise}
          onClose={() => {
            setDetailExercise(null);
            setSwapExIdx(null);
          }}
          onSelectExercise={(ex) => setDetailExercise(ex)}
          onSwapWith={
            swapExIdx !== null ? (id) => void handleSwapExercise(id) : undefined
          }
        />

        <ExercisePickerSheet
          open={pickerOpen}
          excludeIds={activeDay.exercises.map((e) => e.exerciseId)}
          onClose={() => setPickerOpen(false)}
          onPick={(ex) => void handleAddExercise(ex)}
        />
      </div>
    );
  }

  // =================== PLANS DIRECTORY VIEW ===================
  return (
    <div className="space-y-4 py-2">
      <div>
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
          Bộ Giáo Án Linh Hoạt
        </h2>
        <p className="text-xs text-[#9A9AA6]">
          Chọn &amp; tùy biến theo số buổi rảnh thực tế mỗi tuần
        </p>
      </div>

      {/* Weekly Target Selector */}
      <div className="card-surface rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-white flex items-center gap-1.5">
            <CalendarRange className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            Tuần này bạn dự kiến tập mấy buổi?
          </span>
          <span className="font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
            {weeklyTargetDays} buổi
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[2, 3, 4, 5, 6].map((n) => {
            const active = weeklyTargetDays === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setWeeklyTargetDays(n)}
                className="py-2 rounded-xl text-xs font-bold tabular-nums transition-all active:scale-95"
                style={{
                  backgroundColor: active ? 'var(--accent)' : '#1C1C22',
                  color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                }}
              >
                {n} buổi
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: 'Tất cả (6)' },
            { id: 'recommended', label: `Gợi ý (${TRAINING_GOALS[trainingGoal].shortLabel})` },
            { id: 'gym', label: 'Gym' },
            { id: 'cardio', label: 'Cardio' },
            { id: 'bodyweight', label: 'Bodyweight' },
          ] as { id: PlanFilter; label: string }[]
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className="px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent)' : '#141418',
                color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                border: active ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Plan Cards */}
      <div className="space-y-3">
        {filteredPlans.map((plan) => {
          const isActive = plan.id === activePlanId;
          const recommended = isPlanRecommended(
            plan,
            trainingGoal,
            weeklyTargetDays
          );

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => {
                setInspectingPlanId(plan.id);
                setSelectedDayIdx(0);
                setEditing(false);
              }}
              className="w-full text-left rounded-3xl p-4 space-y-2.5 transition-all active:scale-[0.99]"
              style={{
                backgroundColor: isActive ? '#181820' : 'var(--bg-card)',
                border: isActive
                  ? '1px solid var(--accent-border)'
                  : '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {isActive && (
                      <span
                        className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-foreground)',
                        }}
                      >
                        Đang dùng
                      </span>
                    )}
                    {recommended && (
                      <span
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        Hợp {weeklyTargetDays} buổi
                      </span>
                    )}
                    {plan.isCustom && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/[0.08] text-[#D1D1DA]">
                        Đã tùy chỉnh
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm text-white">{plan.name}</h3>
                  <p className="text-[11px] text-[#9A9AA6] mt-0.5">
                    {plan.days.length} buổi xoay vòng • {plan.recommendedDaysPerWeek}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#646470] shrink-0 mt-1" />
              </div>

              <p className="text-xs text-[#9A9AA6] leading-relaxed line-clamp-2">
                {plan.description}
              </p>

              {/* Day chips preview */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1">
                  {plan.days.map((d) => (
                    <span
                      key={d.id}
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#0E0E13] text-[#D1D1DA] border border-white/[0.07]"
                    >
                      {d.code}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Layers className="w-3 h-3 text-[#646470]" />
                  {plan.modes.map((m) => (
                    <span
                      key={m}
                      className="text-[10px] font-medium text-[#9A9AA6]"
                    >
                      {MODE_LABELS[m]}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
