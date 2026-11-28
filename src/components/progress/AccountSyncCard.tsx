import { useState } from 'react';
import {
  Cloud,
  CloudOff,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { isFirebaseConfigured } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';

export function AccountSyncCard() {
  const user = useAuthStore((s) => s.user);
  const syncing = useAuthStore((s) => s.syncing);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const syncError = useAuthStore((s) => s.syncError);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signOutUser = useAuthStore((s) => s.signOutUser);
  const triggerManualSync = useAuthStore((s) => s.triggerManualSync);

  const [showGuide, setShowGuide] = useState(false);

  const formatSyncTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <section className="card-surface rounded-3xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isFirebaseConfigured ? (
            <Cloud className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          ) : (
            <CloudOff className="w-4 h-4 text-[#9A9AA6]" />
          )}
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Đồng bộ Đám mây (Firebase)
          </h3>
        </div>
        <span
          className="px-2 py-0.5 rounded-md text-[12px] font-bold"
          style={{
            backgroundColor: user
              ? 'var(--accent-soft)'
              : 'rgba(255,255,255,0.06)',
            color: user ? 'var(--accent)' : '#9A9AA6',
          }}
        >
          {user
            ? 'Đã kết nối'
            : isFirebaseConfigured
            ? 'Chưa đăng nhập'
            : 'Chế độ Local'}
        </span>
      </div>

      {/* Signed-in state */}
      {user ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#101015] border border-white/[0.06]">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border border-white/15 shrink-0"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">
                {user.displayName}
              </p>
              <p className="text-[13px] text-[#9A9AA6] truncate">{user.email}</p>
              {lastSyncedAt && (
                <p className="text-[12px] text-emerald-400 flex items-center gap-1 mt-0.5 tabular-nums">
                  <CheckCircle2 className="w-3 h-3" />
                  Đã đồng bộ lúc {formatSyncTime(lastSyncedAt)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void triggerManualSync()}
              className="py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-foreground)',
              }}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
              />
              {syncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
            </button>

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="py-2.5 px-3 rounded-xl bg-white/[0.07] text-xs font-bold text-[#D1D1DA] flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>
      ) : isFirebaseConfigured ? (
        <div className="space-y-3">
          <p className="text-xs text-[#9A9AA6] leading-relaxed">
            Đăng nhập Google để tự động lưu lịch sử tập, giáo án tùy chỉnh &amp; cân nặng lên <strong className="text-white">Firebase Firestore</strong> — đồng bộ tức thì giữa iPhone và máy tính.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-4 rounded-2xl bg-white text-[#0A0A0D] font-bold text-xs flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            Đăng nhập với Google
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs text-[#9A9AA6] leading-relaxed">
            Hiện app đang lưu dữ liệu cục bộ (IndexedDB). Để bật <strong className="text-white">Đăng nhập Google &amp; Đồng bộ iPhone ↔ PC</strong>, chỉ cần thêm khóa Firebase vào file <code className="text-[13px] text-white bg-white/10 px-1.5 py-0.5 rounded">.env.local</code>.
          </p>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="w-full py-2 px-3 rounded-xl bg-white/[0.06] text-[13px] font-bold text-[#E5E5EC] flex items-center justify-between"
          >
            <span>Xem 4 bước gắn Firebase miễn phí (~3 phút)</span>
            {showGuide ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
          {showGuide && (
            <ol className="text-[13px] text-[#9A9AA6] space-y-1.5 list-decimal list-inside p-3 rounded-2xl bg-[#0D0D12] border border-white/[0.06] leading-relaxed">
              <li>
                Tạo project miễn phí tại <strong className="text-white">console.firebase.google.com</strong>.
              </li>
              <li>
                Bật <strong className="text-white">Authentication → Google</strong> (thêm domain GitHub Pages vào <em>Authorized domains</em>).
              </li>
              <li>
                Tạo <strong className="text-white">Firestore Database</strong> và dán rule từ file <code className="text-white">firestore.rules</code>.
              </li>
              <li>
                Copy <code className="text-white">.env.example</code> thành <code className="text-white">.env.local</code>, dán 6 biến cấu hình Web App vào rồi chạy lại — nút <strong>Đăng nhập Google</strong> sẽ tự kích hoạt!
              </li>
            </ol>
          )}
        </div>
      )}

      {syncError && (
        <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-start gap-2 text-[13px] text-amber-200">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{syncError}</span>
        </div>
      )}
    </section>
  );
}
