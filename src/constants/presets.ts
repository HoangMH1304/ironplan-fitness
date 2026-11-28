import type { AccentTheme, TrainingGoal, WorkoutMode } from '../types/fitness';

export interface GoalMeta {
  id: TrainingGoal;
  label: string;
  shortLabel: string;
  tagline: string;
  repFocus: string;
  restFocus: string;
  cardioAdvice: string;
}

export const TRAINING_GOALS: Record<TrainingGoal, GoalMeta> = {
  bulk: {
    id: 'bulk',
    label: 'Tăng cân / Tăng cơ',
    shortLabel: 'Tăng cơ',
    tagline: 'Ưu tiên tạ nặng, tăng tiến mức tạ (Progressive Overload)',
    repFocus: '6–12 reps',
    restFocus: '90–150 giây',
    cardioAdvice: '1–2 buổi Cardio nhẹ/tuần',
  },
  cut: {
    id: 'cut',
    label: 'Giảm cân / Giảm mỡ',
    shortLabel: 'Giảm mỡ',
    tagline: 'Giữ khối cơ bằng tạ + kết hợp Cardio / HIIT đốt năng lượng',
    repFocus: '10–15 reps',
    restFocus: '45–75 giây',
    cardioAdvice: '2–3 buổi Cardio hoặc HIIT/tuần',
  },
  recomp: {
    id: 'recomp',
    label: 'Giữ dáng / Sức bền',
    shortLabel: 'Giữ dáng',
    tagline: 'Cân bằng sức mạnh, linh hoạt Gym – Bodyweight – Cardio',
    repFocus: '8–12 reps',
    restFocus: '60–90 giây',
    cardioAdvice: '2 buổi Cardio vừa/tuần',
  },
};

export interface ModeMeta {
  id: WorkoutMode;
  label: string;
  subtitle: string;
}

export const WORKOUT_MODES: Record<WorkoutMode, ModeMeta> = {
  gym: {
    id: 'gym',
    label: 'Gym',
    subtitle: 'Tạ đòn, tạ đơn & máy',
  },
  cardio: {
    id: 'cardio',
    label: 'Cardio',
    subtitle: 'Chạy bộ, HIIT, đốt mỡ',
  },
  bodyweight: {
    id: 'bodyweight',
    label: 'Bodyweight',
    subtitle: 'Calisthenics tại nhà',
  },
};

export interface AccentMeta {
  id: AccentTheme;
  name: string;
  hex: string;
  description: string;
}

export const ACCENT_THEMES: AccentMeta[] = [
  {
    id: 'lime',
    name: 'Electric Lime',
    hex: '#CCFF00',
    description: 'Thể thao hiện đại, năng lượng cao',
  },
  {
    id: 'orange',
    name: 'Hyper Orange',
    hex: '#FF5F1F',
    description: 'Mạnh mẽ, nhiệt huyết (Strava / Nike)',
  },
  {
    id: 'blue',
    name: 'Electric Blue',
    hex: '#3B82F6',
    description: 'Gọn gàng, sắc nét (Hevy / Strong)',
  },
];

export interface Phase1PreviewSession {
  code: string;
  title: string;
  focusVi: string;
  durationMin: number;
  muscles: string[];
  exercises: {
    name: string;
    vi: string;
    prescription: string;
  }[];
}

export function getPreviewSession(
  goal: TrainingGoal,
  mode: WorkoutMode
): Phase1PreviewSession {
  if (mode === 'cardio') {
    if (goal === 'cut') {
      return {
        code: 'HIIT',
        title: 'HIIT Fat Burner',
        focusVi: 'Đốt mỡ cường độ cao & Core',
        durationMin: 30,
        muscles: ['Tim mạch', 'Chân', 'Bụng'],
        exercises: [
          { name: 'Treadmill Sprint Intervals', vi: 'Chạy biến tốc (30s nhanh / 60s chậm)', prescription: '8 hiệp' },
          { name: 'Assault Bike / Cycling', vi: 'Đạp xe cường độ cao', prescription: '10 phút' },
          { name: 'Hanging Leg Raises', vi: 'Đu xà đá bụng dưới', prescription: '3 × 15' },
        ],
      };
    }
    return {
      code: 'ZONE 2',
      title: 'Zone 2 Endurance',
      focusVi: 'Tim mạch bền bỉ & phục hồi chủ động',
      durationMin: 35,
      muscles: ['Tim mạch', 'Chân'],
      exercises: [
        { name: 'Incline Treadmill Walk', vi: 'Đi bộ dốc 10–12%, tốc độ 4.5–5 km/h', prescription: '25 phút' },
        { name: 'Jump Rope', vi: 'Nhảy dây nhịp đều', prescription: '3 × 2 phút' },
        { name: 'Plank Hold', vi: 'Giữ Plank siết cơ lõi', prescription: '3 × 60s' },
      ],
    };
  }

  if (mode === 'bodyweight') {
    return {
      code: 'BW-A',
      title: 'Upper Calisthenics',
      focusVi: 'Tập tại nhà / Công viên — Không cần tạ',
      durationMin: 40,
      muscles: ['Ngực', 'Lưng', 'Vai', 'Bụng'],
      exercises: [
        { name: 'Pull-Ups', vi: 'Hít xà đơn rộng tay', prescription: goal === 'bulk' ? '4 × 6–10' : '4 × 10–12' },
        { name: 'Push-Ups (Decline / Standard)', vi: 'Chống đẩy chuẩn form', prescription: '4 × 15–20' },
        { name: 'Pike Push-Ups', vi: 'Chống đẩy chữ V vào vai', prescription: '3 × 10–12' },
        { name: 'Mountain Climbers', vi: 'Leo núi đốt mỡ cơ lõi', prescription: '3 × 40s' },
      ],
    };
  }

  // Default: Gym mode
  const repRange = goal === 'bulk' ? '6–10' : goal === 'cut' ? '10–15' : '8–12';
  return {
    code: 'PUSH',
    title: 'Push Day — Đẩy',
    focusVi: 'Ngực, Vai trước/giữa & Tay sau',
    durationMin: goal === 'cut' ? 50 : 60,
    muscles: ['Ngực', 'Vai', 'Tay sau'],
    exercises: [
      { name: 'Barbell Bench Press', vi: 'Đẩy ngực ngang tạ đòn', prescription: `4 × ${repRange}` },
      { name: 'Incline Dumbbell Press', vi: 'Đẩy ngực trên tạ đơn', prescription: `3 × ${repRange}` },
      { name: 'Dumbbell Lateral Raise', vi: 'Bay vai giữa tạ đơn', prescription: '4 × 12–15' },
      { name: 'Cable Tricep Pushdown', vi: 'Kéo cáp tay sau', prescription: '3 × 12–15' },
    ],
  };
}
