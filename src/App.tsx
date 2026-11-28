import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { useAppStore } from './store/useAppStore';
import { useAuthStore } from './store/useAuthStore';
import { TodayView } from './views/TodayView';
import { PlanView } from './views/PlanView';
import { LibraryView } from './views/LibraryView';
import { ProgressView } from './views/ProgressView';

export function App() {
  const activeTab = useAppStore((s) => s.activeTab);
  const accentTheme = useAppStore((s) => s.accentTheme);
  const initAuthListener = useAuthStore((s) => s.initAuthListener);

  // Sync accent theme to root element for CSS custom properties
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentTheme);
  }, [accentTheme]);

  // Initialize Firebase Google Auth & online auto-sync listener
  useEffect(() => {
    return initAuthListener();
  }, [initAuthListener]);

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {activeTab === 'today' && <TodayView />}
          {activeTab === 'plan' && <PlanView />}
          {activeTab === 'library' && <LibraryView />}
          {activeTab === 'progress' && <ProgressView />}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}

export default App;
