import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Clock, Flame, Trophy } from 'lucide-react';
import { useWorkoutStore } from '../../store/useWorkoutStore';
import { useAppStore } from '../../store/useAppStore';
import { getExerciseById } from '../../data/exercises';
import { formatDuration } from '../../utils/workoutStats';

export function WorkoutSummaryModal() {
  const summary = useWorkoutStore((s) => s.lastSummary);
  const clearSummary = useWorkoutStore((s) => s.clearSummary);
  const weightUnit = useAppStore((s) => s.weightUnit);

  return (
    <AnimatePresence>
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={clearSummary}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-[390px] rounded-[30px] bg-[#14141A] border border-white/15 p-5 space-y-5 shadow-2xl"
          >
            {/* Hero Celebration */}
            <div className="text-center space-y-2">
              <div
                className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                  boxShadow: '0 0 30px var(--accent-glow)',
                }}
              >
                <Trophy className="w-7 h-7" />
              </div>
              <p
                className="text-[13px] font-extrabold uppercase tracking-widest"
                style={{ color: 'var(--accent)' }}
              >
                Hoàn thành buổi tập!
              </p>
              <h2 className="font-display text-3xl font-extrabold uppercase text-white leading-none">
                {summary.session.dayTitle}
              </h2>
              <p className="text-xs text-[#9A9AA6]">
                Đã lưu vào lịch sử tập và tự động chuyển sang buổi tiếp theo.
              </p>
            </div>

            {/* 3 Core Stats */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#0D0D12] border border-white/[0.07] p-3 text-center">
                <Clock className="w-4 h-4 text-[#9A9AA6] mx-auto mb-1" />
                <span className="font-display text-xl font-extrabold text-white tabular-nums block">
                  {formatDuration(summary.session.durationSeconds)}
                </span>
                <span className="text-[12px] text-[#7D7D8A]">Thời gian</span>
              </div>

              <div className="rounded-2xl bg-[#0D0D12] border border-white/[0.07] p-3 text-center">
                <Flame className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--accent)' }} />
                <span className="font-display text-xl font-extrabold text-white tabular-nums block">
                  {summary.session.totalVolume.toLocaleString('vi-VN')}
                </span>
                <span className="text-[12px] text-[#7D7D8A]">Volume ({weightUnit})</span>
              </div>

              <div className="rounded-2xl bg-[#0D0D12] border border-white/[0.07] p-3 text-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="font-display text-xl font-extrabold text-white tabular-nums block">
                  {summary.completedSetsCount}
                </span>
                <span className="text-[12px] text-[#7D7D8A]">Hiệp hoàn tất</span>
              </div>
            </div>

            {/* New Personal Records */}
            {summary.prs.length > 0 && (
              <div className="rounded-2xl bg-[#1A1A23] border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  <Award className="w-4 h-4" />
                  Kỷ lục cá nhân mới ({summary.prs.length} PR)
                </div>
                <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                  {summary.prs.map((pr) => {
                    const ex = getExerciseById(pr.exerciseId);
                    return (
                      <div
                        key={pr.exerciseId}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-white truncate pr-2">
                          {ex?.name ?? pr.exerciseId}
                        </span>
                        <span className="font-bold text-[#E5E5EC] tabular-nums shrink-0">
                          {pr.weight}
                          {weightUnit} × {pr.reps} (1RM ~{pr.estimated1RM})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={clearSummary}
              className="w-full py-3.5 rounded-2xl font-display text-lg font-extrabold uppercase tracking-wider active:scale-[0.98] transition-transform"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-foreground)',
              }}
            >
              Về trang chủ
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
