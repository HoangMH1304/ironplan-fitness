import { useEffect, useState } from 'react';
import { Share, X } from 'lucide-react';

const DISMISS_KEY = 'ironplan-ios-install-dismissed';

export function IosInstallBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.localStorage.getItem(DISMISS_KEY) === '1') return;

    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isIos && !isStandalone) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  };

  return (
    <div className="shrink-0 mx-4 mt-2 p-3 rounded-2xl bg-[#181822] border border-white/12 flex items-start gap-2.5 text-[13px] text-[#D1D1DA]">
      <div
        className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        <Share className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 min-w-0 leading-relaxed">
        <p className="font-bold text-white">Cài IRONPLAN lên iPhone</p>
        <p className="text-[#9A9AA6]">
          Bấm nút <strong className="text-white">Chia sẻ</strong> ở Safari →{' '}
          <strong className="text-white">Thêm vào MH chính</strong> để chạy Fullscreen &amp; Offline.
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Ẩn thông báo"
        className="p-1 text-[#7D7D8A]"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
