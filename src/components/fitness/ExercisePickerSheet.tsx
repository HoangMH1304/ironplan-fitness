import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Search, X } from 'lucide-react';
import { EXERCISES, MODE_LABELS, MUSCLE_LABELS } from '../../data/exercises';
import type { Exercise, WorkoutMode } from '../../types/fitness';

interface ExercisePickerSheetProps {
  open: boolean;
  title?: string;
  excludeIds?: string[];
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
}

export function ExercisePickerSheet({
  open,
  title = 'Thêm bài tập vào buổi',
  excludeIds = [],
  onClose,
  onPick,
}: ExercisePickerSheetProps) {
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<WorkoutMode | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const exclude = new Set(excludeIds);
    return EXERCISES.filter((ex) => {
      if (exclude.has(ex.id)) return false;
      if (modeFilter !== 'all' && ex.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.viSubtitle.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => MUSCLE_LABELS[m].toLowerCase().includes(q))
      );
    });
  }, [query, modeFilter, excludeIds]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[430px] h-[82dvh] bg-[#141418] border-t sm:border border-white/12 rounded-t-[28px] sm:rounded-[28px] flex flex-col overflow-hidden"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            <div className="px-4 pb-3 border-b border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng"
                  className="p-2 rounded-full bg-white/[0.07] text-[#D1D1DA]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#646470] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên bài (Bench, Squat, Xà, HIIT...)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0D0D11] border border-white/10 text-xs text-white placeholder:text-[#646470] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="flex gap-1.5">
                {(['all', 'gym', 'cardio', 'bodyweight'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className="px-3 py-1 rounded-full text-[13px] font-bold transition-colors"
                    style={{
                      backgroundColor:
                        modeFilter === m ? 'var(--accent)' : '#1C1C22',
                      color:
                        modeFilter === m ? 'var(--accent-foreground)' : '#9A9AA6',
                    }}
                  >
                    {m === 'all' ? 'Tất cả' : MODE_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2 pb-safe">
              {filtered.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    onPick(ex);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#1A1A21] border border-white/[0.06] text-left active:scale-[0.98] transition-transform"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{ex.name}</p>
                    <p className="text-[13px] text-[#9A9AA6] truncate">
                      {ex.viSubtitle} •{' '}
                      {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                    </p>
                  </div>
                  <span
                    className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-xs text-[#7D7D8A] py-8">
                  Không tìm thấy bài tập phù hợp.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
