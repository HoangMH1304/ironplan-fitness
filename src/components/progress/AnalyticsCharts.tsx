import { useState } from 'react';

export interface WeeklyVolumePoint {
  label: string;
  volume: number;
  sessions: number;
}

export function WeeklyVolumeChart({
  data,
  unit,
}: {
  data: WeeklyVolumePoint[];
  unit: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(data.length - 1);
  const maxVal = Math.max(1, ...data.map((d) => d.volume));
  const active = data[selectedIdx] ?? data[data.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[12px] uppercase tracking-wider text-[#7D7D8A]">
            {active ? `Tuần ${active.label}` : 'Volume tuần'}
          </p>
          <p className="font-display text-2xl font-extrabold text-white tabular-nums leading-tight">
            {(active?.volume ?? 0).toLocaleString('vi-VN')}{' '}
            <span className="text-xs font-semibold text-[#9A9AA6]">{unit}</span>
          </p>
        </div>
        <span
          className="px-2.5 py-1 rounded-lg text-[13px] font-bold tabular-nums"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
          }}
        >
          {active?.sessions ?? 0} buổi
        </span>
      </div>

      <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
        {data.map((point, idx) => {
          const pct = point.volume > 0 ? Math.max(10, (point.volume / maxVal) * 100) : 4;
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={point.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="flex flex-col items-center gap-1.5 h-full justify-end group"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className="w-full max-w-[28px] rounded-t-lg transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: isSelected
                      ? 'var(--accent)'
                      : point.volume > 0
                      ? 'rgba(255,255,255,0.2)'
                      : 'rgba(255,255,255,0.06)',
                    boxShadow: isSelected ? '0 0 14px var(--accent-glow)' : 'none',
                  }}
                />
              </div>
              <span
                className="text-[12px] font-semibold tabular-nums"
                style={{ color: isSelected ? 'var(--accent)' : '#7D7D8A' }}
              >
                {point.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface LineChartPoint {
  label: string;
  value: number;
  subLabel?: string;
}

export function TrendLineChart({
  data,
  unit,
  emptyText = 'Chưa đủ dữ liệu để vẽ biểu đồ.',
}: {
  data: LineChartPoint[];
  unit: string;
  emptyText?: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <p className="text-xs text-[#7D7D8A] text-center py-6">{emptyText}</p>
    );
  }

  const activeIdx =
    selectedIdx !== null && selectedIdx < data.length
      ? selectedIdx
      : data.length - 1;
  const active = data[activeIdx];

  const width = 320;
  const height = 110;
  const padX = 16;
  const padY = 14;

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const coords = data.map((d, i) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (i / (data.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((d.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
      : '';

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[12px] uppercase tracking-wider text-[#7D7D8A]">
            {active.label}
            {active.subLabel ? ` • ${active.subLabel}` : ''}
          </p>
          <p className="font-display text-2xl font-extrabold text-white tabular-nums leading-tight">
            {active.value}{' '}
            <span className="text-xs font-semibold text-[#9A9AA6]">{unit}</span>
          </p>
        </div>
        {data.length >= 2 && (
          <span className="text-[13px] font-bold text-[#9A9AA6] tabular-nums">
            {data[data.length - 1].value - data[0].value >= 0 ? '+' : ''}
            {(data[data.length - 1].value - data[0].value).toFixed(1)} {unit}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28 overflow-visible"
      >
        <defs>
          <linearGradient id="accentAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal guide lines */}
        <line
          x1={padX}
          y1={padY}
          x2={width - padX}
          y2={padY}
          stroke="rgba(255,255,255,0.06)"
          strokeDasharray="3 3"
        />
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="rgba(255,255,255,0.06)"
          strokeDasharray="3 3"
        />

        {areaPath && <path d={areaPath} fill="url(#accentAreaGrad)" />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <g
              key={`${c.label}-${idx}`}
              onClick={() => setSelectedIdx(idx)}
              className="cursor-pointer"
            >
              <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isSelected ? 5 : 3.5}
                fill={isSelected ? 'var(--accent)' : '#141418'}
                stroke="var(--accent)"
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex justify-between text-[12px] text-[#7D7D8A] tabular-nums px-1">
        <span>{data[0].label}</span>
        {data.length > 2 && <span>{data[Math.floor(data.length / 2)].label}</span>}
        {data.length > 1 && <span>{data[data.length - 1].label}</span>}
      </div>
    </div>
  );
}
