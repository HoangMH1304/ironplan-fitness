import type { MuscleGroup } from '../../types/fitness';

interface MuscleMapProps {
  primaryMuscles: MuscleGroup[];
  secondaryMuscles?: MuscleGroup[];
  compact?: boolean;
}

export function MuscleMap({
  primaryMuscles,
  secondaryMuscles = [],
  compact = false,
}: MuscleMapProps) {
  const isFullBody = primaryMuscles.includes('full_body');
  const isCardio = primaryMuscles.includes('cardio');

  const getFill = (muscle: MuscleGroup): { fill: string; opacity: number } => {
    if (primaryMuscles.includes(muscle)) {
      return { fill: 'var(--accent)', opacity: 1 };
    }
    if (secondaryMuscles.includes(muscle) || isFullBody) {
      return { fill: 'var(--accent)', opacity: isFullBody ? 0.55 : 0.36 };
    }
    return { fill: '#2A2A35', opacity: 1 };
  };

  const chest = getFill('chest');
  const shoulders = getFill('shoulders');
  const biceps = getFill('biceps');
  const triceps = getFill('triceps');
  const back = getFill('back');
  const abs = getFill('abs');
  const quads = getFill('quads');
  const hamstrings = getFill('hamstrings');
  const glutes = getFill('glutes');
  const calves = getFill('calves');

  const heightClass = compact ? 'h-28' : 'h-44';

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-center gap-4">
        {/* FRONT VIEW */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 110 210"
            className={`${heightClass} w-auto overflow-visible`}
            aria-label="Bản đồ cơ mặt trước"
          >
            {/* Head & Neck */}
            <circle cx="55" cy="18" r="11" fill="#23232C" stroke="#343442" strokeWidth="1" />
            <rect x="49" y="29" width="12" height="7" rx="3" fill="#23232C" />

            {/* Torso base */}
            <path
              d="M34 40 L76 40 L71 98 L39 98 Z"
              fill="#1E1E26"
            />

            {/* Shoulders (Front Delts) */}
            <path
              d="M34 38 C24 39 21 47 22 57 L33 56 L36 41 Z"
              fill={shoulders.fill}
              fillOpacity={shoulders.opacity}
            />
            <path
              d="M76 38 C86 39 89 47 88 57 L77 56 L74 41 Z"
              fill={shoulders.fill}
              fillOpacity={shoulders.opacity}
            />

            {/* Chest (Pecs) */}
            <path
              d="M36 42 L53.5 42 L53.5 64 C46 66 38 63 35 56 Z"
              fill={chest.fill}
              fillOpacity={chest.opacity}
            />
            <path
              d="M74 42 L56.5 42 L56.5 64 C64 66 72 63 75 56 Z"
              fill={chest.fill}
              fillOpacity={chest.opacity}
            />

            {/* Cardio Heart Pulse Indicator */}
            {isCardio && (
              <circle
                cx="62"
                cy="52"
                r="5.5"
                fill="var(--accent)"
                stroke="#0A0A0D"
                strokeWidth="1.5"
              />
            )}

            {/* Biceps & Forearms */}
            <path
              d="M22 59 L31 58 L29 84 L20 83 Z"
              fill={biceps.fill}
              fillOpacity={biceps.opacity}
            />
            <path
              d="M88 59 L79 58 L81 84 L90 83 Z"
              fill={biceps.fill}
              fillOpacity={biceps.opacity}
            />
            <path d="M20 86 L28 86 L25 112 L18 111 Z" fill="#23232C" />
            <path d="M90 86 L82 86 L85 112 L92 111 Z" fill="#23232C" />

            {/* Abs (6-pack blocks) */}
            <rect x="44" y="67" width="9.5" height="8" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />
            <rect x="56.5" y="67" width="9.5" height="8" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />
            <rect x="44.5" y="77" width="9" height="8" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />
            <rect x="56.5" y="77" width="9" height="8" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />
            <rect x="45.5" y="87" width="8" height="9" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />
            <rect x="56.5" y="87" width="8" height="9" rx="2.5" fill={abs.fill} fillOpacity={abs.opacity} />

            {/* Pelvis */}
            <path d="M39 99 L71 99 L67 110 L43 110 Z" fill="#23232C" />

            {/* Quads */}
            <path
              d="M38 111 L53 111 L51 154 L40 154 C36 140 36 124 38 111 Z"
              fill={quads.fill}
              fillOpacity={quads.opacity}
            />
            <path
              d="M72 111 L57 111 L59 154 L70 154 C74 140 74 124 72 111 Z"
              fill={quads.fill}
              fillOpacity={quads.opacity}
            />

            {/* Knees */}
            <ellipse cx="45.5" cy="158" rx="5.5" ry="4" fill="#1E1E26" />
            <ellipse cx="64.5" cy="158" rx="5.5" ry="4" fill="#1E1E26" />

            {/* Calves (Front / Shins) */}
            <path
              d="M40 164 L51 164 L49 198 L42 198 Z"
              fill={calves.fill}
              fillOpacity={calves.opacity}
            />
            <path
              d="M70 164 L59 164 L61 198 L68 198 Z"
              fill={calves.fill}
              fillOpacity={calves.opacity}
            />
          </svg>
          {!compact && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#7D7D8A] mt-1">
              Mặt trước
            </span>
          )}
        </div>

        {/* BACK VIEW */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 110 210"
            className={`${heightClass} w-auto overflow-visible`}
            aria-label="Bản đồ cơ mặt sau"
          >
            {/* Head & Neck */}
            <circle cx="55" cy="18" r="11" fill="#23232C" stroke="#343442" strokeWidth="1" />
            <rect x="49" y="29" width="12" height="7" rx="3" fill="#23232C" />

            {/* Rear Delts / Shoulders */}
            <path
              d="M34 38 C24 39 21 47 22 57 L33 56 L36 41 Z"
              fill={shoulders.fill}
              fillOpacity={shoulders.opacity}
            />
            <path
              d="M76 38 C86 39 89 47 88 57 L77 56 L74 41 Z"
              fill={shoulders.fill}
              fillOpacity={shoulders.opacity}
            />

            {/* Traps & Upper/Mid Back + Lats */}
            <path
              d="M45 36 L65 36 L75 44 L73 72 L67 96 L43 96 L37 72 L35 44 Z"
              fill={back.fill}
              fillOpacity={back.opacity}
            />
            {/* Spine divider */}
            <line x1="55" y1="39" x2="55" y2="95" stroke="#0A0A0D" strokeWidth="2" />

            {/* Triceps & Forearms */}
            <path
              d="M22 59 L31 58 L29 84 L20 83 Z"
              fill={triceps.fill}
              fillOpacity={triceps.opacity}
            />
            <path
              d="M88 59 L79 58 L81 84 L90 83 Z"
              fill={triceps.fill}
              fillOpacity={triceps.opacity}
            />
            <path d="M20 86 L28 86 L25 112 L18 111 Z" fill="#23232C" />
            <path d="M90 86 L82 86 L85 112 L92 111 Z" fill="#23232C" />

            {/* Glutes */}
            <path
              d="M39 98 L54 98 L54 118 C46 120 39 116 38 109 Z"
              fill={glutes.fill}
              fillOpacity={glutes.opacity}
            />
            <path
              d="M71 98 L56 98 L56 118 C64 120 71 116 72 109 Z"
              fill={glutes.fill}
              fillOpacity={glutes.opacity}
            />

            {/* Hamstrings */}
            <path
              d="M38 119 L53 119 L51 156 L40 156 Z"
              fill={hamstrings.fill}
              fillOpacity={hamstrings.opacity}
            />
            <path
              d="M72 119 L57 119 L59 156 L70 156 Z"
              fill={hamstrings.fill}
              fillOpacity={hamstrings.opacity}
            />

            {/* Calves (Back) */}
            <path
              d="M40 161 L51 161 C52 174 50 185 48 198 L42 198 C39 184 38 173 40 161 Z"
              fill={calves.fill}
              fillOpacity={calves.opacity}
            />
            <path
              d="M70 161 L59 161 C58 174 60 185 62 198 L68 198 C71 184 72 173 70 161 Z"
              fill={calves.fill}
              fillOpacity={calves.opacity}
            />
          </svg>
          {!compact && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#7D7D8A] mt-1">
              Mặt sau
            </span>
          )}
        </div>
      </div>

      {/* Legend (Full mode only) */}
      {!compact && (
        <div className="flex items-center gap-4 mt-3 text-[10px] text-[#9A9AA6]">
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            Cơ chính
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)', opacity: 0.36 }}
            />
            Cơ phụ
          </span>
        </div>
      )}
    </div>
  );
}
