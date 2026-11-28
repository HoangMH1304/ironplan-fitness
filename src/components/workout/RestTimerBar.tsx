import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, SkipForward, Timer, X } from 'lucide-react';
import { useWorkoutStore } from '../../store/useWorkoutStore';
import { formatDuration } from '../../utils/workoutStats';
import { playRestFinishedChime } from '../../utils/sound';

export function RestTimerBar() {
  const restTimer = useWorkoutStore((s) => s.restTimer);
  const adjustRestTimer = useWorkoutStore((s) => s.adjustRestTimer);
  const clearRestTimer = useWorkoutStore((s) => s.clearRestTimer);
  const markRestTimerFinished = useWorkoutStore((s) => s.markRestTimerFinished);

  const [remainingSec, setRemainingSec] = useState(0);

  useEffect(() => {
    if (!restTimer.endTime) {
      setRemainingSec(0);
      return;
    }

    const tick = () => {
      if (!restTimer.endTime) return;
      const diff = Math.ceil((restTimer.endTime - Date.now()) / 1000);
      if (diff <= 0) {
        setRemainingSec(0);
        playRestFinishedChime();
        markRestTimerFinished();
      } else {
        setRemainingSec(diff);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [restTimer.endTime, markRestTimerFinished]);

  // Auto-dismiss finished flash after 4.5s
  useEffect(() => {
    if (!restTimer.finishedFlash) return;
    const timeout = window.setTimeout(() => {
      clearRestTimer();
    }, 4500);
    return () => window.clearTimeout(timeout);
  }, [restTimer.finishedFlash, clearRestTimer]);

  const isRunning = Boolean(restTimer.endTime && remainingSec > 0);
  const isVisible = isRunning || restTimer.finishedFlash;
  const progress =
    isRunning && restTimer.totalSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSec / restTimer.totalSeconds) * 100))
      : 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="fixed sm:absolute bottom-3 inset-x-3 z-50 pb-safe"
        >
          {restTimer.finishedFlash ? (
            <div
              className="rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xl"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-foreground)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 animate-bounce" />
                <div>
                  <p className="font-display text-lg font-extrabold uppercase leading-none">
                    Hết giờ nghỉ — Vào hiệp tiếp!
                  </p>
                  <p className="text-[13px] opacity-80 mt-0.5 truncate max-w-[230px]">
                    {restTimer.exerciseName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearRestTimer}
                aria-label="Đóng"
                className="p-1.5 rounded-full bg-black/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden bg-[#16161D]/95 backdrop-blur-xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
              {/* Progress bar */}
              <div className="h-1 w-full bg-white/10">
                <div
                  className="h-full transition-[width] duration-200"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>

              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)' }}
                  >
                    <Timer className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="font-display text-2xl font-extrabold leading-none tabular-nums block"
                      style={{ color: 'var(--accent)' }}
                    >
                      {formatDuration(remainingSec)}
                    </span>
                    <span className="text-[12px] text-[#9A9AA6] truncate block max-w-[125px]">
                      Nghỉ • {restTimer.exerciseName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => adjustRestTimer(-15)}
                    className="px-2.5 py-2 rounded-xl bg-white/[0.08] text-[13px] font-bold text-white tabular-nums active:scale-95 transition-transform"
                  >
                    -15s
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustRestTimer(15)}
                    className="px-2.5 py-2 rounded-xl bg-white/[0.08] text-[13px] font-bold text-white tabular-nums active:scale-95 transition-transform"
                  >
                    +15s
                  </button>
                  <button
                    type="button"
                    onClick={clearRestTimer}
                    className="px-2.5 py-2 rounded-xl text-[13px] font-bold flex items-center gap-1 active:scale-95 transition-transform"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }}
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    Bỏ qua
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
