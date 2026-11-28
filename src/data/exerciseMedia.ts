const CDN_BASE =
  'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises';

/**
 * Verified mapping of all 67 IRONPLAN exercise IDs -> yuhonas/free-exercise-db folder IDs.
 * Every folder contains 0.jpg (Start position) and 1.jpg (Peak contraction) under Public Domain (Unlicense).
 */
export const EXERCISE_MEDIA_FOLDER: Record<string, string> = {
  // Chest (Gym)
  'barbell-bench-press': 'Barbell_Bench_Press_-_Medium_Grip',
  'incline-dumbbell-press': 'Incline_Dumbbell_Press',
  'incline-barbell-press': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  'dumbbell-bench-press': 'Dumbbell_Bench_Press',
  'machine-chest-press': 'Leverage_Chest_Press',
  'cable-chest-flye': 'Cable_Crossover',
  'pec-deck-flye': 'Butterfly',
  'weighted-chest-dip': 'Dips_-_Chest_Version',

  // Back (Gym)
  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'neutral-grip-pulldown': 'Close-Grip_Front_Lat_Pulldown',
  'barbell-bent-over-row': 'Bent_Over_Barbell_Row',
  'seated-cable-row': 'Seated_Cable_Rows',
  'one-arm-dumbbell-row': 'One-Arm_Dumbbell_Row',
  'chest-supported-row': 'Leverage_Iso_Row',
  'conventional-deadlift': 'Barbell_Deadlift',
  'cable-face-pull': 'Face_Pull',

  // Shoulders (Gym)
  'barbell-overhead-press': 'Standing_Military_Press',
  'dumbbell-shoulder-press': 'Dumbbell_Shoulder_Press',
  'machine-shoulder-press': 'Machine_Shoulder_Military_Press',
  'dumbbell-lateral-raise': 'Side_Lateral_Raise',
  'cable-lateral-raise': 'Cable_Seated_Lateral_Raise',
  'reverse-pec-deck': 'Reverse_Machine_Flyes',
  'dumbbell-rear-delt-flye': 'Seated_Bent-Over_Rear_Delt_Raise',

  // Biceps (Gym)
  'barbell-bicep-curl': 'Barbell_Curl',
  'incline-dumbbell-curl': 'Incline_Dumbbell_Curl',
  'dumbbell-hammer-curl': 'Hammer_Curls',
  'cable-bicep-curl': 'Standing_Biceps_Cable_Curl',

  // Triceps (Gym)
  'cable-tricep-pushdown': 'Triceps_Pushdown_-_Rope_Attachment',
  'overhead-cable-extension': 'Cable_Rope_Overhead_Triceps_Extension',
  'ez-bar-skull-crusher': 'EZ-Bar_Skullcrusher',

  // Legs (Gym)
  'barbell-back-squat': 'Barbell_Full_Squat',
  'leg-press': 'Leg_Press',
  'romanian-deadlift': 'Romanian_Deadlift',
  'dumbbell-rdl': 'Stiff-Legged_Dumbbell_Deadlift',
  'bulgarian-split-squat': 'Split_Squat_with_Dumbbells',
  'dumbbell-walking-lunge': 'Dumbbell_Lunges',
  'goblet-squat': 'Goblet_Squat',
  'leg-extension': 'Leg_Extensions',
  'seated-leg-curl': 'Seated_Leg_Curl',
  'standing-calf-raise': 'Standing_Calf_Raises',

  // Abs / Core (Gym)
  'cable-crunch': 'Cable_Crunch',
  'hanging-leg-raise': 'Hanging_Leg_Raise',
  'ab-wheel-rollout': 'Ab_Roller',

  // Bodyweight / Calisthenics
  'pull-ups': 'Pullups',
  'chin-ups': 'Chin-Up',
  'inverted-row': 'Inverted_Row',
  'push-ups': 'Pushups',
  'decline-push-ups': 'Decline_Push-Up',
  'diamond-push-ups': 'Push-Ups_-_Close_Triceps_Position',
  'pike-push-ups': 'Handstand_Push-Ups',
  'bench-dips': 'Bench_Dips',
  'bodyweight-squat': 'Bodyweight_Squat',
  'bw-split-squat': 'Split_Squats',
  'jump-squats': 'Freehand_Jump_Squat',
  'glute-bridge': 'Single_Leg_Glute_Bridge',
  'plank-hold': 'Plank',
  'hollow-body-hold': 'Dead_Bug',
  'mountain-climbers': 'Mountain_Climbers',
  burpees: 'Frog_Hops',

  // Cardio & Conditioning
  'incline-treadmill-walk': 'Walking_Treadmill',
  'treadmill-hiit-sprints': 'Running_Treadmill',
  'outdoor-zone2-run': 'Trail_Running_Walking',
  'assault-bike-hiit': 'Bicycling_Stationary',
  'rowing-machine-intervals': 'Rowing_Stationary',
  'stairmaster-climb': 'Stairmaster',
  'jump-rope-intervals': 'Rope_Jumping',
  'kettlebell-swings': 'One-Arm_Kettlebell_Swings',
};

export function getExerciseImageUrls(exerciseId: string): [string, string] | null {
  const folder = EXERCISE_MEDIA_FOLDER[exerciseId];
  if (!folder) return null;
  return [`${CDN_BASE}/${folder}/0.jpg`, `${CDN_BASE}/${folder}/1.jpg`];
}

export function getExerciseThumbnailUrl(exerciseId: string): string | null {
  const folder = EXERCISE_MEDIA_FOLDER[exerciseId];
  if (!folder) return null;
  return `${CDN_BASE}/${folder}/0.jpg`;
}

export function getYouTubeTutorialUrl(exerciseName: string): string {
  const query = `${exerciseName} proper form tutorial shorts`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
