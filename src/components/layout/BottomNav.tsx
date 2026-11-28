import { Flame, CalendarRange, Dumbbell, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import type { AppTab } from '../../types/fitness';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Flame }[] = [
  { id: 'today', label: 'Hôm nay', icon: Flame },
  { id: 'plan', label: 'Giáo án', icon: CalendarRange },
  { id: 'library', label: 'Bài tập', icon: Dumbbell },
  { id: 'progress', label: 'Tiến độ', icon: TrendingUp },
];

export function BottomNav() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed sm:absolute bottom-0 inset-x-0 z-40 glass-nav border-t border-white/[0.08] pb-safe pt-2 px-3"
    >
      <div className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className="relative flex flex-col items-center justify-center py-1.5 rounded-2xl active:scale-95 transition-transform"
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    border: '1px solid var(--accent-border)',
                  }}
                />
              )}
              <Icon
                className="relative z-10 w-5 h-5 transition-colors"
                style={{ color: isActive ? 'var(--accent)' : '#7D7D8A' }}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span
                className="relative z-10 text-[10px] font-semibold mt-1 transition-colors"
                style={{ color: isActive ? '#F5F5F7' : '#7D7D8A' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
