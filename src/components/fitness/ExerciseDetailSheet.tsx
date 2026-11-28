import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, RefreshCw, Dumbbell, ShieldAlert } from 'lucide-react';
import type { Exercise } from '../../types/fitness';
import {
  DIFFICULTY_LABELS,
  EQUIPMENT_LABELS,
  MODE_LABELS,
  MUSCLE_LABELS,
  getExerciseById,
} from '../../data/exercises';
import { MuscleMap } from './MuscleMap';
import { ExerciseMediaPreview } from './ExerciseMediaPreview';

interface ExerciseDetailSheetProps {
  exercise: Exercise | null;
  onClose: () => void;
  onSelectExercise?: (exercise: Exercise) => void;
  onSwapWith?: (newExerciseId: string) => void;
}

export function ExerciseDetailSheet({
  exercise,
  onClose,
  onSelectExercise,
  onSwapWith,
}: ExerciseDetailSheetProps) {
  const alternatives = exercise
    ? exercise.alternatives
        .map((id) => getExerciseById(id))
        .filter((e): e is Exercise => Boolean(e))
    : [];

  return (
    <AnimatePresence>
      {exercise && (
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
            className="relative z-10 w-full max-w-[430px] max-h-[86dvh] bg-[#141418] border-t sm:border border-white/12 rounded-t-[28px] sm:rounded-[28px] flex flex-col overflow-hidden"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="px-5 pt-1 pb-3 border-b border-white/[0.08] flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="px-2 py-0.5 rounded-md text-[12px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    {MODE_LABELS[exercise.mode]}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[12px] font-medium bg-white/[0.06] text-[#D1D1DA]">
                    {DIFFICULTY_LABELS[exercise.difficulty]}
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
                className="p-2 rounded-full bg-white/[0.07] text-[#D1D1DA] active:scale-90 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-5 pb-safe">
              {/* 2-Phase Real Photo Demo + YouTube Video Shortcut */}
              <ExerciseMediaPreview
                exerciseId={exercise.id}
                exerciseName={exercise.name}
              />

              {/* Muscle Map Card */}
              <div className="rounded-2xl bg-[#0D0D11] border border-white/[0.07] p-4">
                <MuscleMap
                  primaryMuscles={exercise.primaryMuscles}
                  secondaryMuscles={exercise.secondaryMuscles}
                />

                <div className="mt-4 pt-3 border-t border-white/[0.07] grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[12px] uppercase tracking-wider text-[#7D7D8A] block">
                      Nhóm cơ chính
                    </span>
                    <span className="font-semibold text-white">
                      {exercise.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[12px] uppercase tracking-wider text-[#7D7D8A] block">
                      Dụng cụ
                    </span>
                    <span className="font-semibold text-[#D1D1DA] flex items-center gap-1">
                      <Dumbbell className="w-3 h-3 text-[#9A9AA6]" />
                      {EQUIPMENT_LABELS[exercise.equipment]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Form Cues */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  Kỹ thuật chuẩn (Form Cues)
                </h4>
                <div className="space-y-2">
                  {exercise.formCues.map((cue, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#1A1A21] border border-white/[0.06]"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent)' }}
                      />
                      <p className="text-xs text-[#E5E5EC] leading-relaxed">{cue}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternatives / Quick Swap */}
              {alternatives.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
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
                          <p className="text-xs font-bold text-white truncate">{alt.name}</p>
                          <p className="text-[13px] text-[#9A9AA6] truncate">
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
                            className="px-3 py-1.5 rounded-xl text-[13px] font-bold shrink-0 active:scale-95 transition-transform"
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
