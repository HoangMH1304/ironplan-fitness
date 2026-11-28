import { useEffect, useState } from 'react';
import { ExternalLink, ImageOff, Pause, Play, Youtube } from 'lucide-react';
import {
  getExerciseImageUrls,
  getYouTubeTutorialUrl,
} from '../../data/exerciseMedia';

interface ExerciseMediaPreviewProps {
  exerciseId: string;
  exerciseName: string;
}

export function ExerciseMediaPreview({
  exerciseId,
  exerciseName,
}: ExerciseMediaPreviewProps) {
  const urls = getExerciseImageUrls(exerciseId);
  const youtubeUrl = getYouTubeTutorialUrl(exerciseName);

  const [frame, setFrame] = useState<0 | 1>(0);
  const [playing, setPlaying] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reset state when switching exercise inside modal
  useEffect(() => {
    setFrame(0);
    setPlaying(true);
    setLoaded(false);
    setFailed(false);
  }, [exerciseId]);

  // Smooth 2-phase animation (Start <-> Peak contraction) every 1.25s
  useEffect(() => {
    if (!playing || !urls || failed) return;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev === 0 ? 1 : 0));
    }, 1250);
    return () => window.clearInterval(id);
  }, [playing, urls, failed]);

  return (
    <div className="space-y-2.5">
      {urls && !failed ? (
        <div className="relative rounded-2xl overflow-hidden bg-[#0D0D11] border border-white/[0.08] aspect-[16/10]">
          {/* Preload & crossfade both frames cleanly */}
          <img
            src={urls[0]}
            alt={`${exerciseName} - Tư thế bắt đầu`}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              frame === 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <img
            src={urls[1]}
            alt={`${exerciseName} - Điểm co cơ`}
            onError={() => setFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              frame === 1 ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {!loaded && (
            <div className="absolute inset-0 bg-[#14141A] animate-pulse flex items-center justify-center text-xs text-[#7D7D8A]">
              Đang tải ảnh minh họa...
            </div>
          )}

          {/* Subtle bottom gradient for legible controls */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

          {/* Top-left phase badge */}
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-[12px] font-bold text-white">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            {frame === 0 ? 'Pha 1: Bắt đầu' : 'Pha 2: Co cơ'}
          </div>

          {/* Bottom-right playback & manual phase controls */}
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
            <div className="flex rounded-xl overflow-hidden bg-black/70 backdrop-blur-md border border-white/15">
              {([0, 1] as const).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setFrame(idx);
                  }}
                  className="px-2.5 py-1 text-[12px] font-bold transition-colors"
                  style={{
                    backgroundColor:
                      frame === idx ? 'var(--accent)' : 'transparent',
                    color:
                      frame === idx ? 'var(--accent-foreground)' : '#D1D1DA',
                  }}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Tạm dừng chuyển động' : 'Chạy chuyển động'}
              className="w-8 h-8 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white active:scale-90 transition-transform"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0D0D11] border border-white/[0.08] p-4 flex items-center gap-3 text-xs text-[#9A9AA6]">
          <ImageOff className="w-5 h-5 text-[#646470] shrink-0" />
          <span>
            Không tải được ảnh minh họa (có thể bạn đang offline và chưa cache ảnh bài này).
          </span>
        </div>
      )}

      {/* 1-tap YouTube Form Tutorial button */}
      <a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-2.5 px-3.5 rounded-2xl bg-[#1A1A22] border border-white/10 flex items-center justify-between gap-2 text-xs font-bold text-white active:scale-[0.98] transition-transform"
      >
        <span className="flex items-center gap-2">
          <Youtube className="w-4 h-4 text-[#FF3B30] shrink-0" />
          Xem video hướng dẫn chuẩn form (YouTube)
        </span>
        <ExternalLink className="w-3.5 h-3.5 text-[#9A9AA6] shrink-0" />
      </a>
    </div>
  );
}
