import { create } from 'zustand';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { pushPreferencesToCloud, syncAllWithCloud } from '../services/cloudSync';

export interface AuthUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

interface AuthState {
  user: AuthUserProfile | null;
  authReady: boolean;
  syncing: boolean;
  lastSyncedAt: number | null;
  syncError: string | null;
  dataRevision: number; // Increments after cloud sync/import so views refresh

  initAuthListener: () => () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  triggerManualSync: () => Promise<void>;
  bumpDataRevision: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  authReady: !isFirebaseConfigured,
  syncing: false,
  lastSyncedAt: null,
  syncError: null,
  dataRevision: 0,

  bumpDataRevision: () => set((s) => ({ dataRevision: s.dataRevision + 1 })),

  initAuthListener: () => {
    if (!isFirebaseConfigured || !auth) {
      set({ authReady: true });
      return () => {};
    }

    // Resolve any pending iOS PWA redirect login
    void getRedirectResult(auth).catch((err) => {
      console.warn('Redirect sign-in check:', err);
    });

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const profile: AuthUserProfile = {
          uid: fbUser.uid,
          displayName: fbUser.displayName ?? 'Gymer',
          email: fbUser.email ?? '',
          photoURL: fbUser.photoURL,
        };
        set({ user: profile, authReady: true, syncError: null });
        void get().triggerManualSync();
      } else {
        set({ user: null, authReady: true });
      }
    });

    // Auto-sync whenever network comes back (e.g., exiting underground gym)
    const handleOnline = () => {
      if (get().user) {
        void get().triggerManualSync();
      }
    };
    window.addEventListener('online', handleOnline);

    return () => {
      unsubAuth();
      window.removeEventListener('online', handleOnline);
    };
  },

  signInWithGoogle: async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      set({
        syncError: 'Chưa cấu hình biến môi trường Firebase (.env.local).',
      });
      return;
    }

    set({ syncError: null });
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      // iOS Standalone PWA often blocks popups -> fall back cleanly to redirect
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      if (code === 'auth/popup-closed-by-user') {
        return;
      }
      set({
        syncError:
          code === 'auth/unauthorized-domain'
            ? 'Domain hiện tại chưa được thêm vào Authorized Domains trên Firebase Console.'
            : 'Đăng nhập Google thất bại. Vui lòng thử lại.',
      });
    }
  },

  signOutUser: async () => {
    if (!auth) return;
    await signOut(auth);
    set({ user: null, lastSyncedAt: null, syncError: null });
  },

  triggerManualSync: async () => {
    const user = get().user;
    if (!user || !isFirebaseConfigured) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      set({ syncError: 'Đang offline — dữ liệu đã lưu trên máy, sẽ tự đồng bộ khi có mạng.' });
      return;
    }

    set({ syncing: true, syncError: null });
    try {
      await syncAllWithCloud(user.uid);
      await pushPreferencesToCloud(user.uid);
      set((s) => ({
        syncing: false,
        lastSyncedAt: Date.now(),
        syncError: null,
        dataRevision: s.dataRevision + 1,
      }));
    } catch (err) {
      console.error('Firebase sync failed:', err);
      set({
        syncing: false,
        syncError:
          'Không thể đồng bộ Firestore. Kiểm tra lại kết nối mạng hoặc Firestore Rules.',
      });
    }
  },
}));
