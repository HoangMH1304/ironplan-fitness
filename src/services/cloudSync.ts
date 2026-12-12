import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { firestore, isFirebaseConfigured } from '../lib/firebase';
import { db, type BodyWeightEntry } from '../db/database';
import { useAppStore } from '../store/useAppStore';
import type {
  AccentTheme,
  ExperienceLevel,
  TrainingGoal,
  WeightUnit,
  WorkoutPlan,
  WorkoutSession,
} from '../types/fitness';

interface CloudPreferences {
  accentTheme: AccentTheme;
  trainingGoal: TrainingGoal;
  weeklyTargetDays: number;
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  activePlanId: string;
  nextDayIndex: number;
  userBodyWeightKg?: number;
  experienceLevel?: ExperienceLevel;
  updatedAt: number;
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function pushPreferencesToCloud(uid: string): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  const s = useAppStore.getState();
  const payload: CloudPreferences = {
    accentTheme: s.accentTheme,
    trainingGoal: s.trainingGoal,
    weeklyTargetDays: s.weeklyTargetDays,
    weightUnit: s.weightUnit,
    defaultRestSeconds: s.defaultRestSeconds,
    activePlanId: s.activePlanId,
    nextDayIndex: s.nextDayIndex,
    userBodyWeightKg: s.userBodyWeightKg,
    experienceLevel: s.experienceLevel,
    updatedAt: Date.now(),
  };
  await setDoc(doc(firestore, 'users', uid, 'meta', 'preferences'), payload, {
    merge: true,
  });
}

export async function pushSessionToCloud(
  uid: string,
  session: WorkoutSession
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await setDoc(
    doc(firestore, 'users', uid, 'sessions', session.id),
    stripUndefined(session)
  );
}

export async function deleteSessionFromCloud(
  uid: string,
  sessionId: string
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await deleteDoc(doc(firestore, 'users', uid, 'sessions', sessionId));
}

export async function pushCustomPlanToCloud(
  uid: string,
  plan: WorkoutPlan
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await setDoc(
    doc(firestore, 'users', uid, 'customPlans', plan.id),
    stripUndefined(plan)
  );
}

export async function deleteCustomPlanFromCloud(
  uid: string,
  planId: string
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await deleteDoc(doc(firestore, 'users', uid, 'customPlans', planId));
}

export async function pushBodyWeightToCloud(
  uid: string,
  entry: BodyWeightEntry
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await setDoc(
    doc(firestore, 'users', uid, 'bodyWeights', entry.id),
    stripUndefined(entry)
  );
}

export async function deleteBodyWeightFromCloud(
  uid: string,
  entryId: string
): Promise<void> {
  if (!isFirebaseConfigured || !firestore) return;
  await deleteDoc(doc(firestore, 'users', uid, 'bodyWeights', entryId));
}

/**
 * Performs a safe 2-way merge between local IndexedDB/Zustand and Cloud Firestore.
 * Local offline workouts are never wiped; cloud records missing locally are pulled down.
 */
export async function syncAllWithCloud(uid: string): Promise<{
  pulledSessions: number;
  pushedSessions: number;
}> {
  if (!isFirebaseConfigured || !firestore) {
    return { pulledSessions: 0, pushedSessions: 0 };
  }

  // 1. Preferences: pull if exists on cloud, otherwise seed cloud from local
  const prefRef = doc(firestore, 'users', uid, 'meta', 'preferences');
  const prefSnap = await getDoc(prefRef);
  if (prefSnap.exists()) {
    const remotePref = prefSnap.data() as Partial<CloudPreferences>;
    const store = useAppStore.getState();
    if (remotePref.accentTheme) store.setAccentTheme(remotePref.accentTheme);
    if (remotePref.trainingGoal) store.setTrainingGoal(remotePref.trainingGoal);
    if (typeof remotePref.weeklyTargetDays === 'number') {
      store.setWeeklyTargetDays(remotePref.weeklyTargetDays);
    }
    if (remotePref.weightUnit) store.setWeightUnit(remotePref.weightUnit);
    if (typeof remotePref.defaultRestSeconds === 'number') {
      store.setDefaultRestSeconds(remotePref.defaultRestSeconds);
    }
    if (typeof remotePref.userBodyWeightKg === 'number') {
      store.setUserBodyWeightKg(remotePref.userBodyWeightKg);
    }
    if (remotePref.experienceLevel) {
      store.setExperienceLevel(remotePref.experienceLevel);
    }
    if (remotePref.activePlanId) {
      useAppStore.setState({
        activePlanId: remotePref.activePlanId,
        nextDayIndex: remotePref.nextDayIndex ?? store.nextDayIndex,
      });
    }
  } else {
    await pushPreferencesToCloud(uid);
  }

  // 2. Sessions 2-way merge
  const [localSessions, remoteSessionsSnap] = await Promise.all([
    db.sessions.toArray(),
    getDocs(collection(firestore, 'users', uid, 'sessions')),
  ]);

  const localSessionMap = new Map(localSessions.map((s) => [s.id, s]));
  const remoteSessionMap = new Map<string, WorkoutSession>();
  remoteSessionsSnap.forEach((d) => {
    remoteSessionMap.set(d.id, d.data() as WorkoutSession);
  });

  const toPullSessions: WorkoutSession[] = [];
  for (const [id, remote] of remoteSessionMap.entries()) {
    if (!localSessionMap.has(id)) {
      toPullSessions.push(remote);
    }
  }
  if (toPullSessions.length > 0) {
    await db.sessions.bulkPut(toPullSessions);
  }

  const toPushSessions: WorkoutSession[] = [];
  for (const [id, local] of localSessionMap.entries()) {
    if (!remoteSessionMap.has(id)) {
      toPushSessions.push(local);
    }
  }
  if (toPushSessions.length > 0) {
    const batch = writeBatch(firestore);
    for (const s of toPushSessions) {
      batch.set(doc(firestore, 'users', uid, 'sessions', s.id), stripUndefined(s));
    }
    await batch.commit();
  }

  // 3. Custom Plans 2-way merge
  const [localPlans, remotePlansSnap] = await Promise.all([
    db.customPlans.toArray(),
    getDocs(collection(firestore, 'users', uid, 'customPlans')),
  ]);
  const localPlanMap = new Map(localPlans.map((p) => [p.id, p]));
  const remotePlanMap = new Map<string, WorkoutPlan>();
  remotePlansSnap.forEach((d) => {
    remotePlanMap.set(d.id, d.data() as WorkoutPlan);
  });

  const toPullPlans: WorkoutPlan[] = [];
  for (const [id, remote] of remotePlanMap.entries()) {
    if (!localPlanMap.has(id)) {
      toPullPlans.push(remote);
    }
  }
  if (toPullPlans.length > 0) {
    await db.customPlans.bulkPut(toPullPlans);
  }

  const toPushPlans: WorkoutPlan[] = [];
  for (const [id, local] of localPlanMap.entries()) {
    if (!remotePlanMap.has(id)) {
      toPushPlans.push(local);
    }
  }
  if (toPushPlans.length > 0) {
    const batch = writeBatch(firestore);
    for (const p of toPushPlans) {
      batch.set(doc(firestore, 'users', uid, 'customPlans', p.id), stripUndefined(p));
    }
    await batch.commit();
  }

  // 4. Body Weight entries 2-way merge
  const [localWeights, remoteWeightsSnap] = await Promise.all([
    db.bodyWeights.toArray(),
    getDocs(collection(firestore, 'users', uid, 'bodyWeights')),
  ]);
  const localWeightMap = new Map(localWeights.map((w) => [w.id, w]));
  const remoteWeightMap = new Map<string, BodyWeightEntry>();
  remoteWeightsSnap.forEach((d) => {
    remoteWeightMap.set(d.id, d.data() as BodyWeightEntry);
  });

  const toPullWeights: BodyWeightEntry[] = [];
  for (const [id, remote] of remoteWeightMap.entries()) {
    if (!localWeightMap.has(id)) {
      toPullWeights.push(remote);
    }
  }
  if (toPullWeights.length > 0) {
    await db.bodyWeights.bulkPut(toPullWeights);
  }

  const toPushWeights: BodyWeightEntry[] = [];
  for (const [id, local] of localWeightMap.entries()) {
    if (!remoteWeightMap.has(id)) {
      toPushWeights.push(local);
    }
  }
  if (toPushWeights.length > 0) {
    const batch = writeBatch(firestore);
    for (const w of toPushWeights) {
      batch.set(doc(firestore, 'users', uid, 'bodyWeights', w.id), stripUndefined(w));
    }
    await batch.commit();
  }

  return {
    pulledSessions: toPullSessions.length,
    pushedSessions: toPushSessions.length,
  };
}

/** Export complete local backup JSON */
export async function exportBackupJSON(): Promise<string> {
  const [sessions, customPlans, bodyWeights] = await Promise.all([
    db.sessions.toArray(),
    db.customPlans.toArray(),
    db.bodyWeights.toArray(),
  ]);
  const s = useAppStore.getState();
  const payload = {
    app: 'IRONPLAN',
    version: 1,
    exportedAt: new Date().toISOString(),
    preferences: {
      accentTheme: s.accentTheme,
      trainingGoal: s.trainingGoal,
      weeklyTargetDays: s.weeklyTargetDays,
      weightUnit: s.weightUnit,
      defaultRestSeconds: s.defaultRestSeconds,
      activePlanId: s.activePlanId,
      nextDayIndex: s.nextDayIndex,
    },
    sessions,
    customPlans,
    bodyWeights,
  };
  return JSON.stringify(payload, null, 2);
}

/** Import & safely merge backup JSON */
export async function importBackupJSON(raw: string): Promise<{
  sessionsCount: number;
  plansCount: number;
  weightsCount: number;
}> {
  const parsed = JSON.parse(raw) as {
    app?: string;
    preferences?: Partial<CloudPreferences>;
    sessions?: WorkoutSession[];
    customPlans?: WorkoutPlan[];
    bodyWeights?: BodyWeightEntry[];
  };

  if (parsed.app !== 'IRONPLAN') {
    throw new Error('File không đúng định dạng backup của IRONPLAN.');
  }

  const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
  const customPlans = Array.isArray(parsed.customPlans) ? parsed.customPlans : [];
  const bodyWeights = Array.isArray(parsed.bodyWeights) ? parsed.bodyWeights : [];

  if (sessions.length > 0) await db.sessions.bulkPut(sessions);
  if (customPlans.length > 0) await db.customPlans.bulkPut(customPlans);
  if (bodyWeights.length > 0) await db.bodyWeights.bulkPut(bodyWeights);

  if (parsed.preferences) {
    const store = useAppStore.getState();
    const p = parsed.preferences;
    if (p.accentTheme) store.setAccentTheme(p.accentTheme);
    if (p.trainingGoal) store.setTrainingGoal(p.trainingGoal);
    if (typeof p.weeklyTargetDays === 'number') store.setWeeklyTargetDays(p.weeklyTargetDays);
    if (p.weightUnit) store.setWeightUnit(p.weightUnit);
    if (typeof p.defaultRestSeconds === 'number') {
      store.setDefaultRestSeconds(p.defaultRestSeconds);
    }
    if (p.activePlanId) {
      useAppStore.setState({
        activePlanId: p.activePlanId,
        nextDayIndex: p.nextDayIndex ?? 0,
      });
    }
  }

  return {
    sessionsCount: sessions.length,
    plansCount: customPlans.length,
    weightsCount: bodyWeights.length,
  };
}
