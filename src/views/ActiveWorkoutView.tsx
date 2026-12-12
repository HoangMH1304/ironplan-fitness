import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Info,
  Lightbulb,
  Minus,
  Plus,
  RefreshCw,
  Scale,
  SlidersHorizontal,
  Timer,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useWorkoutStore, type ActiveSetLog } from '../store/useWorkoutStore';
import { useAppStore } from '../store/useAppStore';
import { getExerciseById } from '../data/exercises';
import { getExerciseThumbnailUrl } from '../data/exerciseMedia';
import { getComputedCoaching } from '../data/exerciseGuides';
import { calculateSessionVolume, formatDuration } from '../utils/workoutStats';
import { RestTimerBar } from '../components/workout/RestTimerBar';
import { ExerciseDetailSheet } from '../components/fitness/ExerciseDetailSheet';
import { ExercisePickerSheet } from '../components/fitness/ExercisePickerSheet';
import type { Exercise } from '../types/fitness';

const REST_OPTIONS = [45, 60, 75, 90, 120, 150];

export function ActiveWorkoutView() {
  const workout = useWorkoutStore((s) => s.activeWorkout);
  const setMinimized = useWorkoutStore((s) => s.setMinimized);
  const updateSet = useWorkoutStore((s) => s.updateSet);
  const toggleSetCompleted = useWorkoutStore((s) => s.toggleSetCompleted);
  const addSet = useWorkoutStore((s) => s.addSet);
  const removeSet = useWorkoutStore((s) => s.removeSet);
  const swapExerciseInWorkout = useWorkoutStore((s) => s.swapExerciseInWorkout);
  const addExerciseToWorkout = useWorkoutStore((s) => s.addExerciseToWorkout);
  const removeExerciseFromWorkout = useWorkoutStore((s) => s.removeExerciseFromWorkout);
  const updateExerciseRest = useWorkoutStore((s) => s.updateExerciseRest);
  const updateExerciseNote = useWorkoutStore((s) => s.updateExerciseNote);
  const finishWorkout = useWorkoutStore((s) => s.finishWorkout);
  const cancelWorkout = useWorkoutStore((s) => s.cancelWorkout);

  const weightUnit = useAppStore((s) => s.weightUnit);
  const userBodyWeightKg = useAppStore((s) => s.userBodyWeightKg);
  const experienceLevel = useAppStore((s) => s.experienceLevel);
  const trainingGoal = useAppStore((s) => s.trainingGoal);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [swapInstanceId, setSwapInstanceId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);

  // Live elapsed timer synced to wall clock
  useEffect(() => {
    if (!workout) return;
    const update = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - workout.startedAt) / 1000)));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [workout]);

  const stats = useMemo(() => {
    if (!workout) return { completedSets: 0, totalSets: 0, volume: 0 };
    let completedSets = 0;
    let totalSets = 0;
    for (const ex of workout.exercises) {
      totalSets += ex.sets.length;
      completedSets += ex.sets.filter((s) => s.completed).length;
    }
    const volume = calculateSessionVolume(workout.exercises);
    return { completedSets, totalSets, volume };
  }, [workout]);

  if (!workout) return null;

  const progressPct =
    stats.totalSets > 0 ? Math.round((stats.completedSets / stats.totalSets) * 100) : 0;

  const cycleSetType = (exId: string, set: ActiveSetLog) => {
    const order: ActiveSetLog['type'][] = ['working', 'warmup', 'drop'];
    const next = order[(order.indexOf(set.type) + 1) % order.length];
    updateSet(exId, set.id, { type: next });
  };

  const stepWeight = (exId: string, set: ActiveSetLog, delta: number) => {
    const nextWeight = Math.max(0, Math.round((set.weight + delta) * 10) / 10);
    updateSet(exId, set.id, { weight: nextWeight });
  };

  const handleFinishClick = async () => {
    if (stats.completedSets === 0 && !confirmFinish) {
      setConfirmFinish(true);
      return;
    }
    await finishWorkout();
  };

  return (
    <div className="fixed sm:absolute inset-0 z-50 bg-[var(--bg-primary)] flex flex-col overflow-hidden">
      {/* Sticky Command Center Header */}
      <header className="pt-safe px-4 pb-3 bg-[#0A0A0D] border-b border-white/10 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Thu gọn buổi tập"
            className="p-2 -ml-1 rounded-xl bg-white/[0.06] text-[#D1D1DA] active:scale-90 transition-transform"
          >
            <ChevronDown className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="font-display text-lg font-extrabold uppercase tracking-wide text-white truncate leading-none">
              {workout.dayTitle}
            </p>
            <div className="flex items-center justify-center gap-3 mt-1 text-[13px] font-semibold text-[#9A9AA6] tabular-nums">
              <span className="flex items-center gap-1 text-white">
                <Clock className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                {formatDuration(elapsedSec)}
              </span>
              <span>•</span>
              <span>
                {stats.volume.toLocaleString('vi-VN')} {weightUnit}
              </span>
              <span>•</span>
              <span>
                {stats.completedSets}/{stats.totalSets} set
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleFinishClick()}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide active:scale-95 transition-transform shrink-0"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-foreground)',
            }}
          >
            Xong
          </button>
        </div>

        {/* Thin session completion bar */}
        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>

        {confirmFinish && (
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-2 text-[13px] text-amber-200">
            <span>Bạn chưa tick xong hiệp nào. Vẫn muốn kết thúc?</span>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmFinish(false)}
                className="px-2 py-1 rounded-lg bg-white/10 text-white font-semibold"
              >
                Tập tiếp
              </button>
              <button
                type="button"
                onClick={() => void finishWorkout()}
                className="px-2 py-1 rounded-lg bg-amber-400 text-black font-bold"
              >
                Kết thúc
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Scrollable Exercise Cards */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-3 pb-36 space-y-3.5">
        {workout.exercises.map((item, exIdx) => {
          const ex = getExerciseById(item.exerciseId);
          if (!ex) return null;
          const isDuration = Boolean(ex.isCardioDuration);
          const isBodyweight = ex.equipment === 'bodyweight' && !isDuration;
          const thumb = getExerciseThumbnailUrl(ex.id);
          const coaching = getComputedCoaching(
            ex,
            userBodyWeightKg,
            experienceLevel,
            trainingGoal,
            weightUnit
          );
          const hasAllZeroWeight =
            !isDuration &&
            !isBodyweight &&
            item.sets.every((s) => s.weight === 0);

          const applySuggestedWeightToSets = (suggestedKg: number) => {
            for (const s of item.sets) {
              if (!s.completed && s.type !== 'warmup') {
                updateSet(item.id, s.id, { weight: suggestedKg });
              }
            }
          };

          const cycleRest = () => {
            const pos = REST_OPTIONS.indexOf(item.restSeconds);
            const nextRest = REST_OPTIONS[(pos + 1) % REST_OPTIONS.length];
            updateExerciseRest(item.id, nextRest);
          };

          return (
            <section
              key={item.id}
              className="card-surface rounded-3xl p-3.5 space-y-3"
            >
              {/* Exercise Header with Photo Thumbnail */}
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDetailExercise(ex);
                    setSwapInstanceId(item.id);
                  }}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                >
                  {thumb && (
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#0D0D11] border border-white/10 shrink-0">
                      <img
                        src={thumb}
                        alt={ex.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[12px] font-extrabold tabular-nums"
                        style={{ color: 'var(--accent)' }}
                      >
                        #{exIdx + 1}
                      </span>
                      <h3 className="text-sm font-extrabold text-white truncate">
                        {ex.name}
                      </h3>
                    </div>
                    <p className="text-[12px] text-[#9A9AA6] truncate mt-0.5">
                      {ex.viSubtitle} • {item.repRange}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={cycleRest}
                    title="Đổi thời gian nghỉ tự động"
                    className="px-2 py-1.5 rounded-xl bg-white/[0.06] text-[12px] font-bold text-[#D1D1DA] flex items-center gap-1 tabular-nums active:scale-95"
                  >
                    <Timer className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                    {item.restSeconds}s
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailExercise(ex);
                      setSwapInstanceId(item.id);
                    }}
                    aria-label="Xem hướng dẫn, setup & đổi bài"
                    className="p-1.5 rounded-xl bg-white/[0.06] text-[#9A9AA6] active:scale-95"
                  >
                    {ex.alternatives.length > 0 ? (
                      <RefreshCw className="w-3.5 h-3.5" />
                    ) : (
                      <Info className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {workout.exercises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExerciseFromWorkout(item.id)}
                      aria-label="Bỏ bài này"
                      className="p-1.5 rounded-xl bg-white/[0.04] text-[#646470] hover:text-red-400 active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Practical Setup & Weight Recommendation Strip */}
              <div className="rounded-2xl bg-[#101016] border border-white/[0.07] p-2.5 space-y-1.5">
                <div className="flex items-start gap-1.5 text-[12px] text-[#D1D1DA]">
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent)' }}
                  />
                  <p className="line-clamp-2 leading-snug">
                    <strong className="text-white">Setup:</strong>{' '}
                    {coaching.guide.equipmentSetup}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                  <span className="text-[12px] font-semibold text-[#9A9AA6] flex items-center gap-1 min-w-0 truncate">
                    <Scale className="w-3 h-3 shrink-0" style={{ color: 'var(--accent)' }} />
                    <span className="truncate">
                      Gợi ý: <strong className="text-white">{coaching.weight.shortBadge}</strong>
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasAllZeroWeight && coaching.weight.suggestedNumericWeight && (
                      <button
                        type="button"
                        onClick={() =>
                          applySuggestedWeightToSets(
                            coaching.weight.suggestedNumericWeight!
                          )
                        }
                        className="px-2 py-1 rounded-lg text-[11px] font-extrabold active:scale-95"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-foreground)',
                        }}
                      >
                        Điền {coaching.weight.suggestedNumericWeight}
                        {weightUnit}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDetailExercise(ex);
                        setSwapInstanceId(item.id);
                      }}
                      className="px-2 py-1 rounded-lg bg-white/[0.07] text-[11px] font-bold text-[#E5E5EC] flex items-center gap-1 active:scale-95"
                    >
                      <Lightbulb className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                      Tips &amp; Hình
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional quick note */}
              <input
                type="text"
                value={item.note}
                onChange={(e) => updateExerciseNote(item.id, e.target.value)}
                placeholder="Ghi chú nhanh (vd: mức ghế số 4, tay hẹp...)"
                className="w-full px-3 py-1.5 rounded-xl bg-[#0D0D11] border border-white/[0.06] text-[13px] text-[#D1D1DA] placeholder:text-[#555562] focus:outline-none focus:border-white/20"
              />

              {/* Set Table Header */}
              <div className="grid grid-cols-[34px_62px_1fr_76px_42px] gap-1.5 items-center px-1 text-[12px] font-bold uppercase tracking-wider text-[#7D7D8A]">
                <span className="text-center">Set</span>
                <span className="text-center">Trước</span>
                <span className="text-center">
                  {isDuration
                    ? 'Thời gian (s)'
                    : isBodyweight
                    ? `+Tạ (${weightUnit})`
                    : `Tạ (${weightUnit})`}
                </span>
                <span className="text-center">{isDuration ? 'Hiệp' : 'Reps'}</span>
                <span className="text-center">✓</span>
              </div>

              {/* Set Rows */}
              <div className="space-y-1.5">
                {item.sets.map((set) => {
                  const badgeLabel =
                    set.type === 'warmup'
                      ? 'W'
                      : set.type === 'drop'
                      ? 'D'
                      : String(set.setNumber);

                  return (
                    <div
                      key={set.id}
                      className="grid grid-cols-[34px_62px_1fr_76px_42px] gap-1.5 items-center p-1 rounded-2xl transition-colors"
                      style={{
                        backgroundColor: set.completed
                          ? 'var(--accent-soft)'
                          : '#101015',
                        border: set.completed
                          ? '1px solid var(--accent-border)'
                          : '1px solid rgba(255,255,255,0.05)',
                      }}
                    >
                      {/* Set Number / Type cycler */}
                      <button
                        type="button"
                        onClick={() => cycleSetType(item.id, set)}
                        title="Bấm đổi loại set (Thường / Khởi động W / Drop D)"
                        className="h-10 rounded-xl font-bold text-xs tabular-nums flex items-center justify-center active:scale-90 transition-transform"
                        style={{
                          backgroundColor:
                            set.type === 'warmup'
                              ? 'rgba(245, 158, 11, 0.18)'
                              : set.type === 'drop'
                              ? 'rgba(239, 68, 68, 0.18)'
                              : 'rgba(255,255,255,0.06)',
                          color:
                            set.type === 'warmup'
                              ? '#FBBF24'
                              : set.type === 'drop'
                              ? '#F87171'
                              : '#E5E5EC',
                        }}
                      >
                        {badgeLabel}
                      </button>

                      {/* Previous Session Record */}
                      <div className="text-center text-[13px] font-medium text-[#7D7D8A] tabular-nums truncate px-0.5">
                        {set.prevLabel ?? '—'}
                      </div>

                      {/* Weight or Duration with +/- Stepper */}
                      {isDuration ? (
                        <input
                          type="number"
                          inputMode="numeric"
                          value={set.durationSeconds ?? 0}
                          onChange={(e) =>
                            updateSet(item.id, set.id, {
                              durationSeconds: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="h-10 w-full rounded-xl bg-[#1A1A22] border border-white/[0.08] text-center text-sm font-bold text-white tabular-nums focus:outline-none focus:border-[var(--accent)]"
                        />
                      ) : (
                        <div className="flex items-center gap-0.5 h-10 rounded-xl bg-[#1A1A22] border border-white/[0.08] px-1">
                          <button
                            type="button"
                            onClick={() => stepWeight(item.id, set, -2.5)}
                            aria-label="Giảm 2.5"
                            className="w-6 h-8 rounded-lg flex items-center justify-center text-[#9A9AA6] active:bg-white/10"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            value={set.weight === 0 ? '' : set.weight}
                            placeholder="0"
                            onChange={(e) =>
                              updateSet(item.id, set.id, {
                                weight: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full min-w-0 bg-transparent text-center text-sm font-bold text-white placeholder:text-[#555562] tabular-nums focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => stepWeight(item.id, set, 2.5)}
                            aria-label="Tăng 2.5"
                            className="w-6 h-8 rounded-lg flex items-center justify-center text-[#9A9AA6] active:bg-white/10"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Reps Input */}
                      <input
                        type="number"
                        inputMode="numeric"
                        value={set.reps === 0 ? '' : set.reps}
                        placeholder="0"
                        onChange={(e) =>
                          updateSet(item.id, set.id, {
                            reps: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="h-10 w-full rounded-xl bg-[#1A1A22] border border-white/[0.08] text-center text-sm font-bold text-white placeholder:text-[#555562] tabular-nums focus:outline-none focus:border-[var(--accent)]"
                      />

                      {/* Big Tactile Complete Checkbox */}
                      <button
                        type="button"
                        onClick={() => toggleSetCompleted(item.id, set.id)}
                        aria-label="Hoàn thành set"
                        className="h-10 w-10 rounded-xl flex items-center justify-center active:scale-90 transition-all"
                        style={{
                          backgroundColor: set.completed
                            ? 'var(--accent)'
                            : '#1F1F28',
                          color: set.completed
                            ? 'var(--accent-foreground)'
                            : '#646470',
                        }}
                      >
                        <Check className="w-5 h-5" strokeWidth={3} />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Add / Remove Set Footer */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => addSet(item.id)}
                  className="flex-1 py-2 rounded-xl bg-white/[0.05] text-xs font-bold text-[#E5E5EC] flex items-center justify-center gap-1 active:scale-[0.98] transition-transform"
                >
                  <Plus className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  Thêm set
                </button>
                {item.sets.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      removeSet(item.id, item.sets[item.sets.length - 1].id)
                    }
                    className="px-3 py-2 rounded-xl bg-white/[0.04] text-[13px] font-semibold text-[#8E8E9B] active:scale-95"
                  >
                    Bớt set
                  </button>
                )}
              </div>
            </section>
          );
        })}

        {/* Add Extra Exercise Mid-Workout */}
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="w-full py-3.5 rounded-2xl border border-dashed border-white/20 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
          style={{ color: 'var(--accent)' }}
        >
          <Plus className="w-4 h-4" />
          Thêm bài tập khác vào buổi này
        </button>

        {/* Cancel Workout */}
        <div className="pt-2">
          {!confirmCancel ? (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="w-full py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400 flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <XCircle className="w-4 h-4" />
              Hủy buổi tập này
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/35 space-y-2.5 text-center">
              <p className="text-xs font-semibold text-red-200">
                Xác nhận hủy buổi tập? Dữ liệu buổi đang tập sẽ không được lưu.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="py-2 rounded-xl bg-white/10 text-xs font-bold text-white"
                >
                  Quay lại tập
                </button>
                <button
                  type="button"
                  onClick={cancelWorkout}
                  className="py-2 rounded-xl bg-red-500 text-xs font-extrabold text-white"
                >
                  Xác nhận hủy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Auto Rest Timer */}
      <RestTimerBar />

      {/* Exercise Detail + Mid-Workout Swap & Weight Auto-Fill */}
      <ExerciseDetailSheet
        exercise={detailExercise}
        onClose={() => {
          setDetailExercise(null);
          setSwapInstanceId(null);
        }}
        onSelectExercise={(ex) => setDetailExercise(ex)}
        onSwapWith={
          swapInstanceId
            ? (newId) => void swapExerciseInWorkout(swapInstanceId, newId)
            : undefined
        }
        onApplySuggestedWeight={
          swapInstanceId
            ? (suggestedKg) => {
                const targetEx = workout.exercises.find(
                  (e) => e.id === swapInstanceId
                );
                if (!targetEx) return;
                for (const s of targetEx.sets) {
                  if (!s.completed && s.type !== 'warmup') {
                    updateSet(swapInstanceId, s.id, { weight: suggestedKg });
                  }
                }
              }
            : undefined
        }
      />

      {/* Exercise Picker */}
      <ExercisePickerSheet
        open={pickerOpen}
        title="Thêm bài vào buổi đang tập"
        excludeIds={workout.exercises.map((e) => e.exerciseId)}
        onClose={() => setPickerOpen(false)}
        onPick={(ex) => void addExerciseToWorkout(ex)}
      />
    </div>
  );
}
