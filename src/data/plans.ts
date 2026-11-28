import type { TrainingGoal, WorkoutPlan } from '../types/fitness';

export const DEFAULT_PLANS: WorkoutPlan[] = [
  {
    id: 'ppl-flexible',
    name: 'Push / Pull / Legs (Xoay vòng)',
    description:
      'Giáo án kinh điển cho nam tăng cơ: chia 3 nhóm Đẩy – Kéo – Chân. Tập 3, 4, 5 hay 6 buổi/tuần đều tự xoay vòng mượt mà không lo lỡ lịch.',
    recommendedDaysPerWeek: '3–6 buổi/tuần',
    suitableGoals: ['bulk', 'recomp'],
    modes: ['gym'],
    days: [
      {
        id: 'ppl-push',
        code: 'PUSH',
        title: 'Push Day — Nhóm Đẩy',
        focusVi: 'Ngực, Vai trước/giữa & Tay sau',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['chest', 'shoulders', 'triceps'],
        exercises: [
          { exerciseId: 'barbell-bench-press', targetSets: 4, repRange: '6–8', restSeconds: 120 },
          { exerciseId: 'incline-dumbbell-press', targetSets: 3, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'cable-chest-flye', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'dumbbell-shoulder-press', targetSets: 3, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'dumbbell-lateral-raise', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-tricep-pushdown', targetSets: 3, repRange: '10–12', restSeconds: 60 },
        ],
      },
      {
        id: 'ppl-pull',
        code: 'PULL',
        title: 'Pull Day — Nhóm Kéo',
        focusVi: 'Lưng xô, Lưng giữa, Vai sau & Tay trước',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['back', 'shoulders', 'biceps'],
        exercises: [
          { exerciseId: 'lat-pulldown', targetSets: 4, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'barbell-bent-over-row', targetSets: 4, repRange: '8–10', restSeconds: 120 },
          { exerciseId: 'seated-cable-row', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'cable-face-pull', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'barbell-bicep-curl', targetSets: 3, repRange: '8–12', restSeconds: 60 },
          { exerciseId: 'dumbbell-hammer-curl', targetSets: 3, repRange: '10–12', restSeconds: 60 },
        ],
      },
      {
        id: 'ppl-legs',
        code: 'LEGS',
        title: 'Leg Day — Thân dưới & Core',
        focusVi: 'Đùi trước, Đùi sau, Mông, Bắp chân & Bụng',
        mode: 'gym',
        estimatedMinutes: 60,
        targetMuscles: ['quads', 'hamstrings', 'glutes', 'calves', 'abs'],
        exercises: [
          { exerciseId: 'barbell-back-squat', targetSets: 4, repRange: '6–8', restSeconds: 150 },
          { exerciseId: 'romanian-deadlift', targetSets: 3, repRange: '8–10', restSeconds: 120 },
          { exerciseId: 'leg-press', targetSets: 3, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'seated-leg-curl', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'standing-calf-raise', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-crunch', targetSets: 3, repRange: '12–15', restSeconds: 60 },
        ],
      },
    ],
  },

  {
    id: 'upper-lower-hybrid',
    name: 'Upper / Lower + Cardio',
    description:
      'Cân bằng hoàn hảo cho người đi làm 3–5 buổi/tuần: 2 buổi Thân trên, 2 buổi Thân dưới xen kẽ 1 buổi Cardio đốt mỡ & Core.',
    recommendedDaysPerWeek: '4–5 buổi/tuần',
    suitableGoals: ['recomp', 'bulk', 'cut'],
    modes: ['gym', 'cardio'],
    days: [
      {
        id: 'ul-upper-a',
        code: 'UPPER A',
        title: 'Upper A — Sức mạnh Thân trên',
        focusVi: 'Ngực, Lưng xô, Vai & Tay (Compound)',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
        exercises: [
          { exerciseId: 'barbell-bench-press', targetSets: 4, repRange: '6–8', restSeconds: 120 },
          { exerciseId: 'barbell-bent-over-row', targetSets: 4, repRange: '6–8', restSeconds: 120 },
          { exerciseId: 'barbell-overhead-press', targetSets: 3, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'lat-pulldown', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'barbell-bicep-curl', targetSets: 3, repRange: '10–12', restSeconds: 60 },
          { exerciseId: 'cable-tricep-pushdown', targetSets: 3, repRange: '10–12', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-lower-a',
        code: 'LOWER A',
        title: 'Lower A — Squat & Đùi trước',
        focusVi: 'Đùi trước, Mông, Đùi sau & Bụng',
        mode: 'gym',
        estimatedMinutes: 50,
        targetMuscles: ['quads', 'glutes', 'hamstrings', 'abs'],
        exercises: [
          { exerciseId: 'barbell-back-squat', targetSets: 4, repRange: '6–8', restSeconds: 150 },
          { exerciseId: 'dumbbell-rdl', targetSets: 3, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'leg-extension', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'standing-calf-raise', targetSets: 3, repRange: '15', restSeconds: 60 },
          { exerciseId: 'hanging-leg-raise', targetSets: 3, repRange: '12–15', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-cardio',
        code: 'CARDIO',
        title: 'Cardio & Core Conditioning',
        focusVi: 'Đốt mỡ, tăng tim mạch & phục hồi chủ động',
        mode: 'cardio',
        estimatedMinutes: 35,
        targetMuscles: ['cardio', 'abs'],
        exercises: [
          { exerciseId: 'incline-treadmill-walk', targetSets: 1, repRange: '20 phút', restSeconds: 60 },
          { exerciseId: 'kettlebell-swings', targetSets: 4, repRange: '15–20', restSeconds: 60 },
          { exerciseId: 'plank-hold', targetSets: 3, repRange: '60s', restSeconds: 45 },
          { exerciseId: 'mountain-climbers', targetSets: 3, repRange: '40s', restSeconds: 45 },
        ],
      },
      {
        id: 'ul-upper-b',
        code: 'UPPER B',
        title: 'Upper B — Phì đại Thân trên',
        focusVi: 'Ngực trên, Xô dày, Vai rộng & Tay',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
        exercises: [
          { exerciseId: 'incline-dumbbell-press', targetSets: 4, repRange: '8–12', restSeconds: 90 },
          { exerciseId: 'chest-supported-row', targetSets: 4, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'cable-chest-flye', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-lateral-raise', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'incline-dumbbell-curl', targetSets: 3, repRange: '10–12', restSeconds: 60 },
          { exerciseId: 'overhead-cable-extension', targetSets: 3, repRange: '10–12', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-lower-b',
        code: 'LOWER B',
        title: 'Lower B — Hinge & Đùi sau',
        focusVi: 'Đùi sau, Mông, Thăng bằng 1 chân & Core',
        mode: 'gym',
        estimatedMinutes: 50,
        targetMuscles: ['hamstrings', 'glutes', 'quads', 'abs'],
        exercises: [
          { exerciseId: 'romanian-deadlift', targetSets: 4, repRange: '8–10', restSeconds: 120 },
          { exerciseId: 'bulgarian-split-squat', targetSets: 3, repRange: '10 mỗi chân', restSeconds: 90 },
          { exerciseId: 'seated-leg-curl', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-crunch', targetSets: 3, repRange: '15', restSeconds: 60 },
        ],
      },
    ],
  },

  {
    id: 'fullbody-cut-hiit',
    name: 'Full Body + HIIT (Giảm mỡ)',
    description:
      'Tối ưu cho mục tiêu giảm cân giữ cơ hoặc tuần chỉ đi được 2–4 buổi: mỗi buổi tập toàn thân kết hợp bài Cardio HIIT đốt năng lượng cao.',
    recommendedDaysPerWeek: '2–4 buổi/tuần',
    suitableGoals: ['cut', 'recomp'],
    modes: ['gym', 'cardio'],
    days: [
      {
        id: 'fb-a',
        code: 'FB-A',
        title: 'Full Body A — Đẩy & Squat',
        focusVi: 'Toàn thân + 15 phút Cardio cuối buổi',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['quads', 'chest', 'back', 'shoulders', 'cardio'],
        exercises: [
          { exerciseId: 'goblet-squat', targetSets: 4, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'dumbbell-bench-press', targetSets: 4, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'lat-pulldown', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'dumbbell-lateral-raise', targetSets: 3, repRange: '15', restSeconds: 45 },
          { exerciseId: 'incline-treadmill-walk', targetSets: 1, repRange: '15 phút', restSeconds: 60 },
        ],
      },
      {
        id: 'fb-hiit',
        code: 'HIIT',
        title: 'HIIT Fat Burn & Abs',
        focusVi: 'Đốt mỡ mạnh, tăng trao đổi chất',
        mode: 'cardio',
        estimatedMinutes: 30,
        targetMuscles: ['cardio', 'abs', 'full_body'],
        exercises: [
          { exerciseId: 'treadmill-hiit-sprints', targetSets: 6, repRange: '30s nhanh / 60s chậm', restSeconds: 60 },
          { exerciseId: 'assault-bike-hiit', targetSets: 5, repRange: '30s nhanh / 45s nhẹ', restSeconds: 45 },
          { exerciseId: 'hanging-leg-raise', targetSets: 3, repRange: '12–15', restSeconds: 45 },
          { exerciseId: 'plank-hold', targetSets: 3, repRange: '60s', restSeconds: 45 },
        ],
      },
      {
        id: 'fb-b',
        code: 'FB-B',
        title: 'Full Body B — Kéo & Hinge',
        focusVi: 'Toàn thân (Đùi sau, Lưng, Ngực trên) + Cardio',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['hamstrings', 'glutes', 'back', 'chest', 'cardio'],
        exercises: [
          { exerciseId: 'romanian-deadlift', targetSets: 4, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'incline-dumbbell-press', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'seated-cable-row', targetSets: 4, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'dumbbell-walking-lunge', targetSets: 3, repRange: '12 mỗi chân', restSeconds: 60 },
          { exerciseId: 'stairmaster-climb', targetSets: 1, repRange: '15 phút', restSeconds: 60 },
        ],
      },
    ],
  },

  {
    id: 'bro-split-5d',
    name: 'Bro Split — Tách 5 Nhóm Cơ',
    description:
      'Mỗi buổi đánh sâu 1 nhóm cơ lớn (Ngực / Lưng / Vai / Tay / Chân), cảm giác pump cơ cực mạnh cho mục tiêu tăng cơ thẩm mỹ.',
    recommendedDaysPerWeek: '4–5 buổi/tuần',
    suitableGoals: ['bulk'],
    modes: ['gym'],
    days: [
      {
        id: 'bro-chest',
        code: 'CHEST',
        title: 'Chest & Abs — Ngày Ngực',
        focusVi: 'Ngực toàn diện (Ngang, Trên, Ép) + Bụng',
        mode: 'gym',
        estimatedMinutes: 50,
        targetMuscles: ['chest', 'abs'],
        exercises: [
          { exerciseId: 'barbell-bench-press', targetSets: 4, repRange: '6–8', restSeconds: 120 },
          { exerciseId: 'incline-dumbbell-press', targetSets: 4, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'machine-chest-press', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'pec-deck-flye', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-crunch', targetSets: 3, repRange: '15', restSeconds: 60 },
        ],
      },
      {
        id: 'bro-back',
        code: 'BACK',
        title: 'Back Day — Ngày Lưng Xô',
        focusVi: 'Độ rộng Xô + Độ dày Lưng giữa',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['back'],
        exercises: [
          { exerciseId: 'conventional-deadlift', targetSets: 3, repRange: '5–6', restSeconds: 150 },
          { exerciseId: 'lat-pulldown', targetSets: 4, repRange: '8–10', restSeconds: 90 },
          { exerciseId: 'chest-supported-row', targetSets: 4, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'one-arm-dumbbell-row', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'neutral-grip-pulldown', targetSets: 3, repRange: '12–15', restSeconds: 60 },
        ],
      },
      {
        id: 'bro-shoulders',
        code: 'DELTS',
        title: 'Shoulder Day — Ngày Vai',
        focusVi: 'Vai trước, Vai giữa rộng & Vai sau',
        mode: 'gym',
        estimatedMinutes: 45,
        targetMuscles: ['shoulders'],
        exercises: [
          { exerciseId: 'barbell-overhead-press', targetSets: 4, repRange: '6–8', restSeconds: 120 },
          { exerciseId: 'dumbbell-lateral-raise', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-lateral-raise', targetSets: 3, repRange: '15', restSeconds: 45 },
          { exerciseId: 'reverse-pec-deck', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'cable-face-pull', targetSets: 3, repRange: '15', restSeconds: 60 },
        ],
      },
      {
        id: 'bro-arms',
        code: 'ARMS',
        title: 'Arm Day — Ngày Tay',
        focusVi: 'Tay trước (Biceps) & Tay sau (Triceps)',
        mode: 'gym',
        estimatedMinutes: 45,
        targetMuscles: ['biceps', 'triceps'],
        exercises: [
          { exerciseId: 'barbell-bicep-curl', targetSets: 4, repRange: '8–10', restSeconds: 75 },
          { exerciseId: 'ez-bar-skull-crusher', targetSets: 4, repRange: '8–10', restSeconds: 75 },
          { exerciseId: 'incline-dumbbell-curl', targetSets: 3, repRange: '10–12', restSeconds: 60 },
          { exerciseId: 'overhead-cable-extension', targetSets: 3, repRange: '10–12', restSeconds: 60 },
          { exerciseId: 'dumbbell-hammer-curl', targetSets: 3, repRange: '12', restSeconds: 60 },
          { exerciseId: 'cable-tricep-pushdown', targetSets: 3, repRange: '12–15', restSeconds: 60 },
        ],
      },
      {
        id: 'bro-legs',
        code: 'LEGS',
        title: 'Leg Day — Ngày Chân',
        focusVi: 'Đùi trước, Đùi sau, Mông & Bắp chân',
        mode: 'gym',
        estimatedMinutes: 55,
        targetMuscles: ['quads', 'hamstrings', 'glutes', 'calves'],
        exercises: [
          { exerciseId: 'barbell-back-squat', targetSets: 4, repRange: '6–8', restSeconds: 150 },
          { exerciseId: 'leg-press', targetSets: 4, repRange: '10–12', restSeconds: 90 },
          { exerciseId: 'romanian-deadlift', targetSets: 4, repRange: '8–10', restSeconds: 120 },
          { exerciseId: 'leg-extension', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'seated-leg-curl', targetSets: 3, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'standing-calf-raise', targetSets: 4, repRange: '15', restSeconds: 60 },
        ],
      },
    ],
  },

  {
    id: 'bodyweight-calisthenics',
    name: 'Bodyweight / Calisthenics',
    description:
      'Tập tại nhà, đi công tác hoặc công viên không cần phòng gym. Xây dựng cơ bắp khô săn chắc và sức mạnh kiểm soát cơ thể.',
    recommendedDaysPerWeek: '3–5 buổi/tuần',
    suitableGoals: ['recomp', 'cut', 'bulk'],
    modes: ['bodyweight', 'cardio'],
    days: [
      {
        id: 'bw-push',
        code: 'BW-PUSH',
        title: 'Calisthenics Push & Core',
        focusVi: 'Ngực, Vai, Tay sau & Cơ lõi (Không tạ)',
        mode: 'bodyweight',
        estimatedMinutes: 40,
        targetMuscles: ['chest', 'shoulders', 'triceps', 'abs'],
        exercises: [
          { exerciseId: 'push-ups', targetSets: 4, repRange: '15–20', restSeconds: 75 },
          { exerciseId: 'decline-push-ups', targetSets: 3, repRange: '12–15', restSeconds: 75 },
          { exerciseId: 'pike-push-ups', targetSets: 3, repRange: '10–12', restSeconds: 75 },
          { exerciseId: 'diamond-push-ups', targetSets: 3, repRange: '10–15', restSeconds: 60 },
          { exerciseId: 'plank-hold', targetSets: 3, repRange: '60s', restSeconds: 45 },
        ],
      },
      {
        id: 'bw-pull',
        code: 'BW-PULL',
        title: 'Calisthenics Pull & Abs',
        focusVi: 'Lưng xô, Tay trước & Bụng với xà đơn',
        mode: 'bodyweight',
        estimatedMinutes: 40,
        targetMuscles: ['back', 'biceps', 'abs'],
        exercises: [
          { exerciseId: 'pull-ups', targetSets: 4, repRange: '6–10', restSeconds: 120 },
          { exerciseId: 'chin-ups', targetSets: 3, repRange: '8–12', restSeconds: 90 },
          { exerciseId: 'inverted-row', targetSets: 4, repRange: '12–15', restSeconds: 75 },
          { exerciseId: 'hanging-leg-raise', targetSets: 3, repRange: '10–15', restSeconds: 60 },
          { exerciseId: 'hollow-body-hold', targetSets: 3, repRange: '40s', restSeconds: 45 },
        ],
      },
      {
        id: 'bw-legs-hiit',
        code: 'BW-LEGS',
        title: 'Legs & Bodyweight Conditioning',
        focusVi: 'Chân, Mông & Đốt mỡ tại nhà',
        mode: 'bodyweight',
        estimatedMinutes: 35,
        targetMuscles: ['quads', 'glutes', 'hamstrings', 'cardio'],
        exercises: [
          { exerciseId: 'bw-split-squat', targetSets: 4, repRange: '12 mỗi chân', restSeconds: 75 },
          { exerciseId: 'bodyweight-squat', targetSets: 4, repRange: '20–25', restSeconds: 60 },
          { exerciseId: 'glute-bridge', targetSets: 3, repRange: '15 mỗi chân', restSeconds: 60 },
          { exerciseId: 'jump-squats', targetSets: 3, repRange: '15', restSeconds: 60 },
          { exerciseId: 'burpees', targetSets: 4, repRange: '30s', restSeconds: 45 },
        ],
      },
    ],
  },

  {
    id: 'cardio-shred',
    name: 'Cardio & Đốt Mỡ Sức Bền',
    description:
      'Chuyên biệt cho giai đoạn siết cân, giảm mỡ bụng và nâng cao thể lực tim mạch (kết hợp Zone 2, HIIT và Bodyweight Circuit).',
    recommendedDaysPerWeek: '3–6 buổi/tuần',
    suitableGoals: ['cut', 'recomp'],
    modes: ['cardio', 'bodyweight'],
    days: [
      {
        id: 'cardio-zone2',
        code: 'ZONE 2',
        title: 'Zone 2 Fat Burn',
        focusVi: 'Đốt mỡ bền vững + Core ổn định',
        mode: 'cardio',
        estimatedMinutes: 40,
        targetMuscles: ['cardio', 'abs'],
        exercises: [
          { exerciseId: 'incline-treadmill-walk', targetSets: 1, repRange: '30 phút', restSeconds: 60 },
          { exerciseId: 'plank-hold', targetSets: 3, repRange: '60s', restSeconds: 45 },
          { exerciseId: 'hollow-body-hold', targetSets: 3, repRange: '40s', restSeconds: 45 },
        ],
      },
      {
        id: 'cardio-hiit-pro',
        code: 'HIIT',
        title: 'HIIT Sprint & Row',
        focusVi: 'Biến tốc cường độ cao đốt calo tối đa',
        mode: 'cardio',
        estimatedMinutes: 30,
        targetMuscles: ['cardio', 'full_body'],
        exercises: [
          { exerciseId: 'treadmill-hiit-sprints', targetSets: 6, repRange: '30s nhanh / 60s chậm', restSeconds: 60 },
          { exerciseId: 'rowing-machine-intervals', targetSets: 4, repRange: '300m nhanh', restSeconds: 60 },
          { exerciseId: 'mountain-climbers', targetSets: 3, repRange: '45s', restSeconds: 45 },
        ],
      },
      {
        id: 'cardio-circuit',
        code: 'CIRCUIT',
        title: 'Home Sweat Circuit',
        focusVi: 'Chuỗi bài đốt mỡ tại nhà không cần máy',
        mode: 'bodyweight',
        estimatedMinutes: 30,
        targetMuscles: ['cardio', 'full_body', 'abs'],
        exercises: [
          { exerciseId: 'jump-rope-intervals', targetSets: 5, repRange: '90s', restSeconds: 45 },
          { exerciseId: 'burpees', targetSets: 4, repRange: '12–15', restSeconds: 60 },
          { exerciseId: 'jump-squats', targetSets: 4, repRange: '15', restSeconds: 45 },
          { exerciseId: 'push-ups', targetSets: 4, repRange: '15', restSeconds: 45 },
          { exerciseId: 'mountain-climbers', targetSets: 4, repRange: '40s', restSeconds: 30 },
        ],
      },
    ],
  },
];

export function isPlanRecommended(
  plan: WorkoutPlan,
  goal: TrainingGoal,
  weeklyDays: number
): boolean {
  if (!plan.suitableGoals.includes(goal)) return false;
  if (weeklyDays <= 3) {
    return (
      plan.id === 'fullbody-cut-hiit' ||
      plan.id === 'ppl-flexible' ||
      plan.id === 'bodyweight-calisthenics'
    );
  }
  if (weeklyDays === 4) {
    return (
      plan.id === 'upper-lower-hybrid' ||
      plan.id === 'fullbody-cut-hiit' ||
      plan.id === 'ppl-flexible'
    );
  }
  return (
    plan.id === 'ppl-flexible' ||
    plan.id === 'bro-split-5d' ||
    plan.id === 'upper-lower-hybrid' ||
    plan.id === 'cardio-shred'
  );
}
