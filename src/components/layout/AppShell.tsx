import { useEffect, useState, type ReactNode } from 'react';
import { ChevronUp, Flame, Smartphone, WifiOff } from 'lucide-react';
import { TopHeader } from './TopHeader';
import { BottomNav } from './BottomNav';
import { IosInstallBanner } from './IosInstallBanner';
import { useWorkoutStore } from '../../store/useWorkoutStore';
import { ActiveWorkoutView } from '../../views/ActiveWorkoutView';
import { WorkoutSummaryModal } from '../workout/WorkoutSummaryModal';
import { formatDuration } from '../../utils/workoutStats';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const isMinimized = useWorkoutStore((s) => s.isMinimized);
  const setMinimized = useWorkoutStore((s) => s.setMinimized);

  const [miniElapsed, setMiniElapsed] = useState(0);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  useEffect(() => {
    if (!activeWorkout || !isMinimized) return;
    const tick = () => {
      setMiniElapsed(
        Math.max(0, Math.floor((Date.now() - activeWorkout.startedAt) / 1000))
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activeWorkout, isMinimized]);

  return (
    <div className="min-h-dvh w-full bg-[#050507] sm:flex sm:flex-col sm:items-center sm:justify-center sm:py-6 sm:px-4">
      {/* Subtle Desktop Preview Notice */}
      <div className="hidden sm:flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#141418] border border-white/10 text-[11px] text-[#9A9AA6]">
        <Smartphone className="w-3.5 h-3.5 text-[var(--accent)]" />
        <span>
          Khung mô phỏng iPhone • Mở trên Safari iOS →{' '}
          <strong className="text-[#F5F5F7]">Thêm vào MH chính</strong> để chạy Fullscreen PWA
        </span>
      </div>

      {/* Main Mobile Container: Locked to exact viewport height on iPhone so BottomNav never scrolls away */}
      <div className="relative w-full h-dvh max-h-dvh sm:h-[844px] sm:max-h-[844px] sm:max-w-[430px] bg-[var(--bg-primary)] sm:rounded-[40px] sm:border sm:border-white/12 sm:shadow-[0_24px_90px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        <TopHeader />

        {isOffline && (
          <div className="shrink-0 mx-4 mt-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center gap-2 text-[11px] text-amber-200">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Chế độ Offline — dữ liệu đang lưu trên máy, sẽ tự đồng bộ khi có mạng.</span>
          </div>
        )}

        <IosInstallBanner />

        <main
          className={`flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-2 ${
            activeWorkout && isMinimized ? 'pb-40' : 'pb-nav-safe'
          }`}
        >
          {children}
        </main>

        {/* Minimized Active Workout Bar */}
        {activeWorkout && isMinimized && (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="fixed sm:absolute bottom-[calc(76px+env(safe-area-inset-bottom,0px))] sm:bottom-[76px] inset-x-3 z-30 p-3 rounded-2xl flex items-center justify-between gap-2 shadow-xl active:scale-[0.98] transition-transform"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-foreground)',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Flame className="w-4 h-4 shrink-0 animate-pulse" />
              <div className="text-left min-w-0">
                <p className="text-xs font-extrabold uppercase truncate leading-tight">
                  Đang tập: {activeWorkout.dayTitle}
                </p>
                <p className="text-[10px] font-bold opacity-80 tabular-nums">
                  {formatDuration(miniElapsed)} • Bấm để quay lại buổi tập
                </p>
              </div>
            </div>
            <ChevronUp className="w-4 h-4 shrink-0" />
          </button>
        )}

        <BottomNav />

        {/* Full-Screen Active Workout Mode Overlay */}
        {activeWorkout && !isMinimized && <ActiveWorkoutView />}
      </div>

      {/* Post-Workout Summary Modal */}
      <WorkoutSummaryModal />
    </div>
  );
}
