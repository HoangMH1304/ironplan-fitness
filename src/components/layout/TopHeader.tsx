import { Cloud, Palette, RefreshCw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { ACCENT_THEMES, TRAINING_GOALS } from '../../constants/presets';

export function TopHeader() {
  const accentTheme = useAppStore((s) => s.accentTheme);
  const setAccentTheme = useAppStore((s) => s.setAccentTheme);
  const trainingGoal = useAppStore((s) => s.trainingGoal);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const user = useAuthStore((s) => s.user);
  const syncing = useAuthStore((s) => s.syncing);

  const cycleAccent = () => {
    const idx = ACCENT_THEMES.findIndex((t) => t.id === accentTheme);
    const next = ACCENT_THEMES[(idx + 1) % ACCENT_THEMES.length];
    setAccentTheme(next.id);
  };

  const goalMeta = TRAINING_GOALS[trainingGoal];

  return (
    <header className="sticky top-0 z-30 pt-safe px-4 pb-2.5 glass-nav border-b border-white/[0.06] flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center font-display font-extrabold text-sm tracking-tight"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-foreground)',
            boxShadow: '0 0 18px var(--accent-glow)',
          }}
        >
          IP
        </div>
        <div>
          <h1 className="font-display text-xl font-extrabold leading-none tracking-wider text-white">
            IRON<span style={{ color: 'var(--accent)' }}>PLAN</span>
          </h1>
          <p className="text-[10px] font-medium uppercase tracking-widest text-[#9A9AA6] mt-0.5">
            {goalMeta.shortLabel} • Flexible Split
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Cloud Sync / User Avatar Shortcut */}
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          aria-label="Tài khoản & Đồng bộ"
          title={user ? `Đã đồng bộ: ${user.email}` : 'Đăng nhập Google & Đồng bộ'}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-full bg-[#1C1C22] border border-white/10 active:scale-95 transition-transform"
        >
          {syncing ? (
            <RefreshCw
              className="w-3.5 h-3.5 animate-spin"
              style={{ color: 'var(--accent)' }}
            />
          ) : user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-full"
            />
          ) : (
            <Cloud
              className="w-3.5 h-3.5"
              style={{ color: user ? 'var(--accent)' : '#7D7D8A' }}
            />
          )}
        </button>

        {/* Quick Accent Switcher */}
        <button
          type="button"
          onClick={cycleAccent}
          aria-label="Đổi màu nhấn"
          title="Bấm để đổi màu Accent"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#1C1C22] border border-white/10 active:scale-95 transition-transform"
        >
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <Palette className="w-3.5 h-3.5 text-[#9A9AA6]" />
        </button>
      </div>
    </header>
  );
}
