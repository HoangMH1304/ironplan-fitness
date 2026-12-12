import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Dumbbell,
  Lightbulb,
  Minus,
  Plus,
  RefreshCw,
  Scale,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wind,
  X,
} from 'lucide-react';
import type { Exercise, ExperienceLevel } from '../../types/fitness';
import {
  DIFFICULTY_LABELS,
  EQUIPMENT_LABELS,
  MODE_LABELS,
  MUSCLE_LABELS,
  getExerciseById,
} from '../../data/exercises';
import {
  EXPERIENCE_LABELS,
  getComputedCoaching,
} from '../../data/exerciseGuides';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { pushPreferencesToCloud } from '../../services/cloudSync';
import { MuscleMap } from './MuscleMap';
import { ExerciseMediaPreview } from './ExerciseMediaPreview';

type GuideTab = 'setup' | 'weight' | 'tips';

interface ExerciseDetailSheetProps {
  exercise: Exercise | null;
  onClose: () => void;
  onSelectExercise?: (exercise: Exercise) => void;
  onSwapWith?: (newExerciseId: string) => void;
  onApplySuggestedWeight?: (weight: number) => void;
}

export function ExerciseDetailSheet({
  exercise,
  onClose,
  onSelectExercise,
  onSwapWith,
  onApplySuggestedWeight,
}: ExerciseDetailSheetProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('setup');

  const userBodyWeightKg = useAppStore((s) => s.userBodyWeightKg);
  const setUserBodyWeightKg = useAppStore((s) => s.setUserBodyWeightKg);
  const experienceLevel = useAppStore((s) => s.experienceLevel);
  const setExperienceLevel = useAppStore((s) => s.setExperienceLevel);
  const trainingGoal = useAppStore((s) => s.trainingGoal);
  const weightUnit = useAppStore((s) => s.weightUnit);
  const authUser = useAuthStore((s) => s.user);

  useEffect(() => {
    setActiveTab('setup');
  }, [exercise?.id]);

  const alternatives = exercise
    ? exercise.alternatives
        .map((id) => getExerciseById(id))
        .filter((e): e is Exercise => Boolean(e))
    : [];

  const coaching = exercise
    ? getComputedCoaching(
        exercise,
        userBodyWeightKg,
        experienceLevel,
        trainingGoal,
        weightUnit
      )
    : null;

  const updateBodyWeight = (nextKg: number) => {
    setUserBodyWeightKg(nextKg);
    if (authUser) {
      void pushPreferencesToCloud(authUser.uid).catch(() => {});
    }
  };

  const updateLevel = (nextLevel: ExperienceLevel) => {
    setExperienceLevel(nextLevel);
    if (authUser) {
      void pushPreferencesToCloud(authUser.uid).catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      {exercise && coaching && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[430px] max-h-[90dvh] bg-[#141418] border-t sm:border border-white/12 rounded-t-[28px] sm:rounded-[28px] flex flex-col overflow-hidden"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="px-5 pt-1 pb-3 border-b border-white/[0.08] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span
                    className="px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    {MODE_LABELS[exercise.mode]}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.06] text-[#D1D1DA]">
                    {DIFFICULTY_LABELS[exercise.difficulty]}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.06] text-[#9A9AA6]">
                    {EQUIPMENT_LABELS[exercise.equipment]}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-extrabold text-white leading-tight">
                  {exercise.name}
                </h3>
                <p className="text-xs text-[#9A9AA6] mt-0.5">{exercise.viSubtitle}</p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="p-2 rounded-full bg-white/[0.07] text-[#D1D1DA] active:scale-90 transition-transform shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 py-4 space-y-4 pb-safe">
              {/* 1. 2-Phase Real Photo Demo + Side-by-Side + YouTube */}
              <ExerciseMediaPreview
                exerciseId={exercise.id}
                exerciseName={exercise.name}
              />

              {/* 2. Quick Highlight Strip: Tailored Weight Recommendation */}
              <button
                type="button"
                onClick={() => setActiveTab('weight')}
                className="w-full p-3 rounded-2xl text-left flex items-center justify-between gap-2 transition-all active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                }}
              >
                <div className="min-w-0">
                  <span
                    className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    Mức phù hợp ({userBodyWeightKg}kg • {EXPERIENCE_LABELS[experienceLevel].label})
                  </span>
                  <p className="text-sm font-extrabold text-white mt-0.5 truncate">
                    {coaching.weight.workingWeightText}
                  </p>
                  {coaching.weight.plateBreakdown && (
                    <p className="text-[12px] text-[#D1D1DA] mt-0.5 truncate">
                      {coaching.weight.plateBreakdown}
                    </p>
                  )}
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-black/35 text-[11px] font-bold text-white shrink-0">
                  Xem ví dụ
                </span>
              </button>

              {/* 3. Structured 3-Tab Switcher */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0D0D11] border border-white/[0.08]">
                {(
                  [
                    { id: 'setup', label: 'Setup & Tư thế' },
                    { id: 'weight', label: 'Tạ & Ví dụ' },
                    { id: 'tips', label: 'Tips & Lỗi sai' },
                  ] as { id: GuideTab; label: string }[]
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className="py-2 rounded-xl text-[12px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'transparent',
                        color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* ================= TAB 1: SETUP & POSTURE ================= */}
              {activeTab === 'setup' && (
                <div className="space-y-4">
                  {/* Equipment Setup Card */}
                  <div className="rounded-2xl bg-[#1A1A22] border border-white/[0.08] p-3.5 space-y-1.5">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                      <SlidersHorizontal
                        className="w-3.5 h-3.5"
                        style={{ color: 'var(--accent)' }}
                      />
                      Cách setup dụng cụ
                    </h4>
                    <p className="text-xs text-[#E5E5EC] leading-relaxed">
                      {coaching.guide.equipmentSetup}
                    </p>
                  </div>

                  {/* Step-by-step Posture */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                      <CheckCircle2
                        className="w-3.5 h-3.5"
                        style={{ color: 'var(--accent)' }}
                      />
                      Tư thế thực hiện chuẩn
                    </h4>
                    <div className="space-y-2">
                      {exercise.formCues.map((cue, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#1A1A21] border border-white/[0.06]"
                        >
                          <span
                            className="w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            {idx + 1}
                          </span>
                          <p className="text-xs text-[#E5E5EC] leading-relaxed">{cue}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Breathing Cue */}
                  <div className="rounded-2xl bg-[#131922] border border-sky-400/20 p-3.5 flex items-start gap-2.5">
                    <Wind className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[12px] font-extrabold uppercase tracking-wider text-sky-300">
                        Nhịp thở chuẩn
                      </p>
                      <p className="text-xs text-[#E5E5EC] mt-0.5 leading-relaxed">
                        {coaching.guide.breathing}
                      </p>
                    </div>
                  </div>

                  {/* Muscle Map */}
                  <div className="rounded-2xl bg-[#0D0D11] border border-white/[0.07] p-4">
                    <MuscleMap
                      primaryMuscles={exercise.primaryMuscles}
                      secondaryMuscles={exercise.secondaryMuscles}
                    />
                    <div className="mt-3 pt-3 border-t border-white/[0.07] grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#7D7D8A] block">
                          Nhóm cơ chính
                        </span>
                        <span className="font-semibold text-white">
                          {exercise.primaryMuscles
                            .map((m) => MUSCLE_LABELS[m])
                            .join(', ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#7D7D8A] block">
                          Cơ hỗ trợ
                        </span>
                        <span className="font-semibold text-[#D1D1DA]">
                          {exercise.secondaryMuscles.length > 0
                            ? exercise.secondaryMuscles
                                .map((m) => MUSCLE_LABELS[m])
                                .join(', ')
                            : 'Cô lập hoàn toàn'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= TAB 2: WEIGHT & PRACTICAL EXAMPLE ================= */}
              {activeTab === 'weight' && (
                <div className="space-y-3.5">
                  {/* Interactive Body Weight & Experience Calculator */}
                  <div className="rounded-2xl bg-[#1A1A22] border border-white/[0.08] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                        Cân nặng của bạn
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateBodyWeight(userBodyWeightKg - 2)}
                          aria-label="Giảm 2kg"
                          className="w-8 h-8 rounded-xl bg-white/[0.08] flex items-center justify-center text-white active:scale-90"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-display text-xl font-extrabold text-white w-14 text-center tabular-nums">
                          {userBodyWeightKg}kg
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBodyWeight(userBodyWeightKg + 2)}
                          aria-label="Tăng 2kg"
                          className="w-8 h-8 rounded-xl bg-white/[0.08] flex items-center justify-center text-white active:scale-90"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(Object.keys(EXPERIENCE_LABELS) as ExperienceLevel[]).map(
                        (lvl) => {
                          const active = experienceLevel === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => updateLevel(lvl)}
                              className="py-2 px-2 rounded-xl text-center transition-colors active:scale-95"
                              style={{
                                backgroundColor: active
                                  ? 'var(--accent)'
                                  : '#101015',
                                color: active
                                  ? 'var(--accent-foreground)'
                                  : '#9A9AA6',
                              }}
                            >
                              <span className="block text-[12px] font-extrabold leading-tight">
                                {EXPERIENCE_LABELS[lvl].label}
                              </span>
                              <span className="block text-[10px] opacity-75 mt-0.5">
                                {EXPERIENCE_LABELS[lvl].desc}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Warm-up & Working Weight Breakdown */}
                  <div className="rounded-2xl bg-[#0D0D11] border border-white/[0.08] p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9AA6]">
                        1. Mức khởi động (Warm-up)
                      </span>
                      <p className="text-xs font-semibold text-white mt-0.5 leading-relaxed">
                        {coaching.weight.warmupText}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-white/[0.07]">
                      <span
                        className="text-[11px] font-extrabold uppercase tracking-wider"
                        style={{ color: 'var(--accent)' }}
                      >
                        2. Mức tập chính đề xuất
                      </span>
                      <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                        {coaching.weight.workingWeightText}
                      </p>
                      {coaching.weight.plateBreakdown && (
                        <p className="text-xs text-[#D1D1DA] mt-1 flex items-center gap-1.5">
                          <Dumbbell className="w-3.5 h-3.5 text-[#9A9AA6] shrink-0" />
                          {coaching.weight.plateBreakdown}
                        </p>
                      )}
                    </div>

                    {onApplySuggestedWeight &&
                      coaching.weight.suggestedNumericWeight && (
                        <button
                          type="button"
                          onClick={() => {
                            onApplySuggestedWeight(
                              coaching.weight.suggestedNumericWeight!
                            );
                            onClose();
                          }}
                          className="w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wide active:scale-[0.98] transition-transform"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-foreground)',
                          }}
                        >
                          Áp nhanh mức {coaching.weight.suggestedNumericWeight}{' '}
                          {weightUnit} vào buổi đang tập
                        </button>
                      )}
                  </div>

                  {/* Concrete Real-World Example */}
                  <div
                    className="rounded-2xl p-4 space-y-1.5"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      border: '1px solid var(--accent-border)',
                    }}
                  >
                    <h4
                      className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Ví dụ thực tế 1 lượt tập
                    </h4>
                    <p className="text-xs text-[#F5F5F7] leading-relaxed">
                      {coaching.weight.practicalScenario}
                    </p>
                  </div>

                  {/* Progression Rule */}
                  <div className="rounded-2xl bg-[#1A1A21] border border-white/[0.06] p-3.5 flex items-start gap-2.5">
                    <TrendingUp
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--accent)' }}
                    />
                    <div>
                      <p className="text-[12px] font-bold text-white">
                        Khi nào nên tăng tạ?
                      </p>
                      <p className="text-xs text-[#D1D1DA] mt-0.5 leading-relaxed">
                        {coaching.weight.progressionRule}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= TAB 3: TIPS, TRICKS & MISTAKES ================= */}
              {activeTab === 'tips' && (
                <div className="space-y-4">
                  {/* Tips & Tricks */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                      <Lightbulb
                        className="w-4 h-4"
                        style={{ color: 'var(--accent)' }}
                      />
                      Tips &amp; Tricks thực chiến phòng gym
                    </h4>
                    {coaching.guide.tipsTricks.map((tip, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-[#1A1A22] border border-white/[0.08] flex items-start gap-2.5"
                      >
                        <Lightbulb
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: 'var(--accent)' }}
                        />
                        <p className="text-xs text-[#F5F5F7] leading-relaxed">
                          {tip}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Common Mistakes */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      Lỗi sai thường gặp cần tránh
                    </h4>
                    {coaching.guide.commonMistakes.map((mistake, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-100 leading-relaxed">
                          {mistake}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Alternatives / Quick Swap */}
                  {alternatives.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 text-[#9A9AA6]" />
                        {onSwapWith
                          ? 'Đổi nhanh bài này (khi máy bận)'
                          : 'Bài tập thay thế tương đương'}
                      </h4>
                      <div className="space-y-2">
                        {alternatives.map((alt) => (
                          <div
                            key={alt.id}
                            className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#1A1A21] border border-white/[0.06]"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectExercise?.(alt)}
                              className="text-left flex-1 min-w-0"
                            >
                              <p className="text-xs font-bold text-white truncate">
                                {alt.name}
                              </p>
                              <p className="text-[12px] text-[#9A9AA6] truncate">
                                {alt.viSubtitle} • {EQUIPMENT_LABELS[alt.equipment]}
                              </p>
                            </button>
                            {onSwapWith && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSwapWith(alt.id);
                                  onClose();
                                }}
                                className="px-3 py-1.5 rounded-xl text-[12px] font-bold shrink-0 active:scale-95 transition-transform"
                                style={{
                                  backgroundColor: 'var(--accent)',
                                  color: 'var(--accent-foreground)',
                                }}
                              >
                                Đổi sang
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
