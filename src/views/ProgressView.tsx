import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Flame,
  Palette,
  Plus,
  Scale,
  Smartphone,
  Timer,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { db, type BodyWeightEntry } from '../db/database';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { ACCENT_THEMES } from '../constants/presets';
import { getExerciseById } from '../data/exercises';
import { estimate1RM, formatDuration } from '../utils/workoutStats';
import {
  deleteBodyWeightFromCloud,
  deleteSessionFromCloud,
  exportBackupJSON,
  importBackupJSON,
  pushBodyWeightToCloud,
  pushPreferencesToCloud,
} from '../services/cloudSync';
import {
  TrendLineChart,
  WeeklyVolumeChart,
  type LineChartPoint,
  type WeeklyVolumePoint,
} from '../components/progress/AnalyticsCharts';
import { AccountSyncCard } from '../components/progress/AccountSyncCard';
import type { WorkoutSession } from '../types/fitness';

type ProgressSubTab = 'overview' | 'history' | 'settings';

export function ProgressView() {
  const accentTheme = useAppStore((s) => s.accentTheme);
  const setAccentTheme = useAppStore((s) => s.setAccentTheme);
  const weightUnit = useAppStore((s) => s.weightUnit);
  const setWeightUnit = useAppStore((s) => s.setWeightUnit);
  const defaultRestSeconds = useAppStore((s) => s.defaultRestSeconds);
  const setDefaultRestSeconds = useAppStore((s) => s.setDefaultRestSeconds);

  const user = useAuthStore((s) => s.user);
  const dataRevision = useAuthStore((s) => s.dataRevision);
  const bumpDataRevision = useAuthStore((s) => s.bumpDataRevision);
  const lastSummary = useWorkoutStore((s) => s.lastSummary);

  const [subTab, setSubTab] = useState<ProgressSubTab>('overview');
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [bodyWeights, setBodyWeights] = useState<BodyWeightEntry[]>([]);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [selectedExId, setSelectedExId] = useState<string>('');
  const [newWeightInput, setNewWeightInput] = useState('');
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadAll = async () => {
      const [allSessions, allWeights] = await Promise.all([
        db.sessions.orderBy('finishedAt').reverse().toArray(),
        db.bodyWeights.orderBy('date').toArray(),
      ]);
      setSessions(allSessions);
      setBodyWeights(allWeights);
    };
    void loadAll();
  }, [dataRevision, lastSummary]);

  // =================== COMPUTED ANALYTICS ===================
  const kpis = useMemo(() => {
    const totalSessions = sessions.length;
    const totalVolume = sessions.reduce((acc, s) => acc + s.totalVolume, 0);
    const totalPRs = sessions.reduce((acc, s) => acc + s.personalRecordsCount, 0);

    // Count active weeks streak
    const weekKeys = new Set<string>();
    for (const s of sessions) {
      const d = new Date(s.finishedAt);
      const diff = d.getDay() === 0 ? 6 : d.getDay() - 1;
      const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - diff);
      weekKeys.add(`${mon.getFullYear()}-${mon.getMonth()}-${mon.getDate()}`);
    }

    return {
      totalSessions,
      totalVolume,
      totalPRs,
      activeWeeks: weekKeys.size,
    };
  }, [sessions]);

  // Monthly calendar days (current month)
  const monthCalendar = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

    const workoutDays = new Set<number>();
    for (const s of sessions) {
      const d = new Date(s.finishedAt);
      if (d.getFullYear() === year && d.getMonth() === month) {
        workoutDays.add(d.getDate());
      }
    }

    return {
      monthLabel: `Tháng ${month + 1}/${year}`,
      leadingBlanks,
      daysInMonth,
      todayDate: now.getDate(),
      workoutDays,
    };
  }, [sessions]);

  // Last 6 weeks volume chart
  const weeklyVolumeData = useMemo<WeeklyVolumePoint[]>(() => {
    const now = new Date();
    const diffToMon = now.getDay() === 0 ? 6 : now.getDay() - 1;
    const currentMon = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - diffToMon
    );

    const points: WeeklyVolumePoint[] = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(currentMon);
      start.setDate(start.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);

      const inWeek = sessions.filter(
        (s) => s.finishedAt >= start.getTime() && s.finishedAt < end.getTime()
      );
      points.push({
        label: `${start.getDate()}/${start.getMonth() + 1}`,
        volume: inWeek.reduce((acc, s) => acc + s.totalVolume, 0),
        sessions: inWeek.length,
      });
    }
    return points;
  }, [sessions]);

  // Logged weighted exercises for 1RM progression selector
  const loggedExercises = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      for (const ex of s.exercises) {
        const hasWeighted = ex.sets.some(
          (set) => set.completed && set.type !== 'warmup' && set.weight > 0
        );
        if (hasWeighted) {
          map.set(ex.exerciseId, (map.get(ex.exerciseId) ?? 0) + 1);
        }
      }
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }, [sessions]);

  const activeExId =
    selectedExId && loggedExercises.includes(selectedExId)
      ? selectedExId
      : loggedExercises[0] ?? '';

  const strengthTrendData = useMemo<LineChartPoint[]>(() => {
    if (!activeExId) return [];
    const chronological = [...sessions].reverse();
    const points: LineChartPoint[] = [];

    for (const s of chronological) {
      const exLog = s.exercises.find((e) => e.exerciseId === activeExId);
      if (!exLog) continue;
      let best1RM = 0;
      let bestSetText = '';
      for (const set of exLog.sets) {
        if (!set.completed || set.type === 'warmup' || set.weight <= 0) continue;
        const est = estimate1RM(set.weight, set.reps);
        if (est > best1RM) {
          best1RM = est;
          bestSetText = `${set.weight}${weightUnit}×${set.reps}`;
        }
      }
      if (best1RM > 0) {
        const d = new Date(s.finishedAt);
        points.push({
          label: `${d.getDate()}/${d.getMonth() + 1}`,
          value: best1RM,
          subLabel: `Best ${bestSetText}`,
        });
      }
    }
    return points;
  }, [sessions, activeExId, weightUnit]);

  const bodyWeightChartData = useMemo<LineChartPoint[]>(() => {
    return bodyWeights.slice(-14).map((w) => {
      const [, mm, dd] = w.date.split('-');
      return {
        label: `${Number(dd)}/${Number(mm)}`,
        value: w.weightKg,
      };
    });
  }, [bodyWeights]);

  // =================== HANDLERS ===================
  const handleAddBodyWeight = async () => {
    const val = parseFloat(newWeightInput.replace(',', '.'));
    if (Number.isNaN(val) || val < 25 || val > 250) return;

    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;

    const entry: BodyWeightEntry = {
      id: dateKey,
      date: dateKey,
      weightKg: Math.round(val * 10) / 10,
    };

    await db.bodyWeights.put(entry);
    useAppStore.getState().setUserBodyWeightKg(entry.weightKg);
    if (user) {
      void Promise.all([
        pushBodyWeightToCloud(user.uid, entry),
        pushPreferencesToCloud(user.uid),
      ]).catch(() => {});
    }
    setNewWeightInput('');
    bumpDataRevision();
  };

  const handleDeleteBodyWeight = async (id: string) => {
    await db.bodyWeights.delete(id);
    if (user) {
      void deleteBodyWeightFromCloud(user.uid, id).catch(() => {});
    }
    bumpDataRevision();
  };

  const handleDeleteSession = async (sessionId: string) => {
    await db.sessions.delete(sessionId);
    if (user) {
      void deleteSessionFromCloud(user.uid, sessionId).catch(() => {});
    }
    bumpDataRevision();
  };

  const handleExportBackup = async () => {
    const json = await exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ironplan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Đã tải file backup (.json) về thiết bị.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const res = await importBackupJSON(text);
      bumpDataRevision();
      setBackupMessage(
        `Khôi phục thành công: ${res.sessionsCount} buổi tập, ${res.plansCount} giáo án, ${res.weightsCount} bản ghi cân nặng.`
      );
    } catch (err) {
      setBackupMessage(
        err instanceof Error ? err.message : 'File backup không hợp lệ.'
      );
    }
  };

  const syncPrefsIfLoggedIn = () => {
    if (user) {
      void pushPreferencesToCloud(user.uid).catch(() => {});
    }
  };

  return (
    <div className="space-y-4 py-2">
      {/* Header & Sub-tab Segmented Control */}
      <div className="space-y-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
            Tiến Độ &amp; Đồng Bộ
          </h2>
          <p className="text-xs text-[#9A9AA6]">
            Thống kê Progressive Overload, cân nặng &amp; Firebase Cloud
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#141418] border border-white/[0.08]">
          {(
            [
              { id: 'overview', label: 'Tổng quan' },
              { id: 'history', label: `Lịch sử (${sessions.length})` },
              { id: 'settings', label: 'Sync & Cài đặt' },
            ] as { id: ProgressSubTab; label: string }[]
          ).map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className="py-2 rounded-xl text-[13px] font-bold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--accent-foreground)' : '#9A9AA6',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================== SUB-TAB 1: OVERVIEW ===================== */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="card-surface rounded-2xl p-3.5">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#7D7D8A] flex items-center gap-1">
                <Flame className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                Tổng buổi tập
              </span>
              <p className="font-display text-3xl font-extrabold text-white tabular-nums mt-1">
                {kpis.totalSessions}
              </p>
              <p className="text-[12px] text-[#9A9AA6]">
                {kpis.activeWeeks} tuần duy trì
              </p>
            </div>

            <div className="card-surface rounded-2xl p-3.5">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#7D7D8A] flex items-center gap-1">
                <Award className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                Tổng Volume
              </span>
              <p className="font-display text-3xl font-extrabold text-white tabular-nums mt-1">
                {kpis.totalVolume >= 1000
                  ? `${(kpis.totalVolume / 1000).toFixed(1)}t`
                  : kpis.totalVolume}
              </p>
              <p className="text-[12px] text-[#9A9AA6]">
                {kpis.totalPRs} kỷ lục PR đạt được
              </p>
            </div>
          </div>

          {/* Monthly Workout Calendar */}
          <section className="card-surface rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Lịch tập {monthCalendar.monthLabel}
              </span>
              <span className="text-[13px] font-bold text-[#9A9AA6] tabular-nums">
                {monthCalendar.workoutDays.size} ngày đã tập
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-bold text-[#646470]">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: monthCalendar.leadingBlanks }).map((_, i) => (
                <div key={`blank-${i}`} />
              ))}
              {Array.from({ length: monthCalendar.daysInMonth }, (_, i) => i + 1).map(
                (dayNum) => {
                  const hasWorkout = monthCalendar.workoutDays.has(dayNum);
                  const isToday = dayNum === monthCalendar.todayDate;
                  return (
                    <div
                      key={dayNum}
                      className="aspect-square rounded-xl flex items-center justify-center text-[13px] font-bold tabular-nums"
                      style={{
                        backgroundColor: hasWorkout
                          ? 'var(--accent)'
                          : isToday
                          ? '#23232F'
                          : '#101015',
                        color: hasWorkout
                          ? 'var(--accent-foreground)'
                          : isToday
                          ? '#FFFFFF'
                          : '#7D7D8A',
                        border:
                          isToday && !hasWorkout
                            ? '1px solid var(--accent-border)'
                            : 'none',
                      }}
                    >
                      {dayNum}
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* Weekly Volume Bar Chart */}
          <section className="card-surface rounded-3xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Tổng Volume 6 tuần gần nhất
            </h3>
            <WeeklyVolumeChart data={weeklyVolumeData} unit={weightUnit} />
          </section>

          {/* 1RM Progressive Overload Chart */}
          <section className="card-surface rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Tiến bộ sức mạnh (1RM)
              </h3>
              {loggedExercises.length > 0 && (
                <select
                  value={activeExId}
                  onChange={(e) => setSelectedExId(e.target.value)}
                  className="max-w-[175px] px-2.5 py-1.5 rounded-xl bg-[#0D0D12] border border-white/10 text-[13px] font-semibold text-white focus:outline-none"
                >
                  {loggedExercises.map((id) => (
                    <option key={id} value={id}>
                      {getExerciseById(id)?.name ?? id}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <TrendLineChart
              data={strengthTrendData}
              unit={weightUnit}
              emptyText="Hoàn thành ít nhất 1 buổi tập tạ để xem biểu đồ tăng tiến 1RM."
            />
          </section>

          {/* Body Weight Tracker (For Bulk / Cut Goals) */}
          <section className="card-surface rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Scale className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Theo dõi Cân nặng (Tăng / Giảm cân)
              </h3>
              {bodyWeights.length > 0 && (
                <span className="text-[13px] font-bold text-[#9A9AA6] tabular-nums">
                  Mới nhất: {bodyWeights[bodyWeights.length - 1].weightKg} kg
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={newWeightInput}
                onChange={(e) => setNewWeightInput(e.target.value)}
                placeholder="Nhập cân nặng hôm nay (vd: 70.5)"
                className="flex-1 px-3 py-2.5 rounded-xl bg-[#0D0D12] border border-white/10 text-xs text-white placeholder:text-[#646470] tabular-nums focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => void handleAddBodyWeight()}
                className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1 active:scale-95 transition-transform shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                Lưu
              </button>
            </div>

            <TrendLineChart
              data={bodyWeightChartData}
              unit="kg"
              emptyText="Nhập cân nặng định kỳ (sáng sau khi ngủ dậy) để theo dõi xu hướng tăng/giảm cân."
            />

            {bodyWeights.length > 0 && (
              <div className="pt-2 border-t border-white/[0.06] space-y-1.5 max-h-28 overflow-y-auto no-scrollbar">
                {[...bodyWeights]
                  .reverse()
                  .slice(0, 5)
                  .map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between text-[13px] text-[#9A9AA6]"
                    >
                      <span className="tabular-nums">{entry.date}</span>
                      <div className="flex items-center gap-2">
                        <strong className="text-white tabular-nums">
                          {entry.weightKg} kg
                        </strong>
                        <button
                          type="button"
                          onClick={() => void handleDeleteBodyWeight(entry.id)}
                          aria-label="Xóa"
                          className="text-[#646470] hover:text-red-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================== SUB-TAB 2: HISTORY ===================== */}
      {subTab === 'history' && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="card-surface rounded-3xl p-8 text-center space-y-2">
              <Flame className="w-8 h-8 text-[#646470] mx-auto" />
              <p className="text-sm font-bold text-white">Chưa có buổi tập nào</p>
              <p className="text-xs text-[#9A9AA6]">
                Vào tab <strong>Hôm nay</strong> và bấm <strong>Bắt đầu tập</strong> để ghi lại buổi tập đầu tiên của bạn.
              </p>
            </div>
          ) : (
            sessions.map((session) => {
              const expanded = expandedSessionId === session.id;
              const dateText = new Date(session.finishedAt).toLocaleString('vi-VN', {
                weekday: 'short',
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              const setsDone = session.exercises.reduce(
                (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
                0
              );

              return (
                <div
                  key={session.id}
                  className="card-surface rounded-3xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSessionId(expanded ? null : session.id)
                    }
                    className="w-full p-4 text-left space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] text-[#9A9AA6]">{dateText}</p>
                        <h3 className="font-display text-xl font-extrabold uppercase text-white leading-tight mt-0.5">
                          {session.dayTitle}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {session.personalRecordsCount > 0 && (
                          <span
                            className="px-2 py-0.5 rounded-md text-[12px] font-extrabold"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            {session.personalRecordsCount} PR
                          </span>
                        )}
                        {expanded ? (
                          <ChevronUp className="w-4 h-4 text-[#9A9AA6]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#9A9AA6]" />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-[13px] font-semibold text-[#D1D1DA] tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#9A9AA6]" />
                        {formatDuration(session.durationSeconds)}
                      </span>
                      <span>•</span>
                      <span>
                        {session.totalVolume.toLocaleString('vi-VN')} {weightUnit}
                      </span>
                      <span>•</span>
                      <span>{setsDone} set hoàn thành</span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-white/[0.07] space-y-3">
                      {session.exercises.map((exLog, i) => {
                        const meta = getExerciseById(exLog.exerciseId);
                        const completedSets = exLog.sets.filter((s) => s.completed);
                        if (completedSets.length === 0) return null;
                        return (
                          <div key={`${exLog.exerciseId}-${i}`} className="space-y-1">
                            <p className="text-xs font-bold text-white">
                              {meta?.name ?? exLog.exerciseId}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {completedSets.map((s) => (
                                <span
                                  key={s.id}
                                  className="px-2 py-1 rounded-lg bg-[#0E0E13] border border-white/[0.07] text-[13px] text-[#D1D1DA] tabular-nums"
                                >
                                  {s.durationSeconds
                                    ? `${s.durationSeconds}s`
                                    : s.weight > 0
                                    ? `${s.weight}${weightUnit} × ${s.reps}`
                                    : `${s.reps} reps`}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => void handleDeleteSession(session.id)}
                        className="w-full py-2 rounded-xl bg-red-500/10 text-[13px] font-bold text-red-400 flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Xóa buổi tập này
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ===================== SUB-TAB 3: SYNC & SETTINGS ===================== */}
      {subTab === 'settings' && (
        <div className="space-y-4">
          {/* Google Sign-In & Firebase Sync */}
          <AccountSyncCard />

          {/* JSON Backup & Restore */}
          <section className="card-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Sao lưu &amp; Khôi phục Offline (JSON)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleExportBackup()}
                className="py-2.5 px-3 rounded-xl bg-[#1C1C24] border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Xuất Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 px-3 rounded-xl bg-[#1C1C24] border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Upload className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Nhập Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImportBackup(f);
                  e.target.value = '';
                }}
              />
            </div>
            {backupMessage && (
              <p className="text-[13px] text-emerald-400">{backupMessage}</p>
            )}
          </section>

          {/* Accent Theme Picker */}
          <section className="card-surface rounded-3xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Chọn màu nhấn (Accent Theme)
              </h3>
            </div>
            <div className="space-y-2">
              {ACCENT_THEMES.map((theme) => {
                const active = accentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setAccentTheme(theme.id);
                      syncPrefsIfLoggedIn();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl transition-all active:scale-[0.98]"
                    style={{
                      backgroundColor: active ? '#1C1C24' : '#111116',
                      border: active
                        ? `1px solid ${theme.hex}`
                        : '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-7 h-7 rounded-xl shrink-0"
                        style={{
                          backgroundColor: theme.hex,
                          boxShadow: active ? `0 0 14px ${theme.hex}55` : 'none',
                        }}
                      />
                      <div className="text-left">
                        <p className="text-xs font-bold text-white">{theme.name}</p>
                        <p className="text-[13px] text-[#9A9AA6]">
                          {theme.description}
                        </p>
                      </div>
                    </div>
                    {active && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: theme.hex,
                          color: theme.id === 'lime' ? '#0A0A0D' : '#FFFFFF',
                        }}
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Weight Unit & Default Rest */}
          <section className="card-surface rounded-3xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#9A9AA6]" />
                <span className="text-xs font-semibold text-white">
                  Đơn vị mức tạ
                </span>
              </div>
              <div className="flex gap-1 p-1 rounded-xl bg-[#0A0A0D] border border-white/10">
                {(['kg', 'lbs'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => {
                      setWeightUnit(unit);
                      syncPrefsIfLoggedIn();
                    }}
                    className="px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors"
                    style={{
                      backgroundColor:
                        weightUnit === unit ? 'var(--accent)' : 'transparent',
                      color:
                        weightUnit === unit
                          ? 'var(--accent-foreground)'
                          : '#9A9AA6',
                    }}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#9A9AA6]" />
                <span className="text-xs font-semibold text-white">
                  Nghỉ mặc định
                </span>
              </div>
              <div className="flex gap-1">
                {[60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setDefaultRestSeconds(sec);
                      syncPrefsIfLoggedIn();
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors"
                    style={{
                      backgroundColor:
                        defaultRestSeconds === sec ? 'var(--accent)' : '#1C1C22',
                      color:
                        defaultRestSeconds === sec
                          ? 'var(--accent-foreground)'
                          : '#9A9AA6',
                    }}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* iOS PWA Install Guide */}
          <section className="card-surface rounded-3xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h3 className="text-xs font-bold text-white">
                Cài lên iPhone (iOS PWA Fullscreen)
              </h3>
            </div>
            <ol className="text-[13px] text-[#9A9AA6] space-y-1 list-decimal list-inside leading-relaxed">
              <li>
                Mở link GitHub Pages của app bằng trình duyệt{' '}
                <strong className="text-white">Safari</strong> trên iPhone.
              </li>
              <li>
                Nhấn biểu tượng <strong className="text-white">Chia sẻ (Share)</strong> ở cạnh dưới.
              </li>
              <li>
                Chọn <strong className="text-white">Thêm vào MH chính (Add to Home Screen)</strong>.
              </li>
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
