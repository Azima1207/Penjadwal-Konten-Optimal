import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  ArrowRightLeft,
  CalendarCheck2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppView,
  DraftContent,
  HourlyGroupStat,
  ScheduledPost,
} from '../types/scheduling';
import {
  findConflictingSchedule,
  findNextNonConflictingIndex,
  formatIndonesianDate,
  getTopThreeHours,
  sortHourlyChronologically,
} from '../utils/schedulerAlgorithm';

interface DashboardViewProps {
  rankedStats: HourlyGroupStat[];
  draftContent: DraftContent;
  existingSchedules: ScheduledPost[];
  selectedRankIndex: number;
  resolutionTrace: string[];
  onSelectRankIndex: (index: number) => void;
  onShiftToNextBest: (
    nextIndex: number,
    traceMessages: string[]
  ) => void;
  onUpdateDraftDate: (date: string) => void;
  onSaveSchedule: (
    chosenStat: HourlyGroupStat,
    conflictResolved: boolean,
    trace: string[]
  ) => void;
  onNavigate: (view: AppView) => void;
}

const BAR_COLORS = ['#22B89A', '#0B1B34', '#0F5C6E'];

export function DashboardView({
  rankedStats,
  draftContent,
  existingSchedules,
  selectedRankIndex,
  resolutionTrace,
  onSelectRankIndex,
  onShiftToNextBest,
  onUpdateDraftDate,
  onSaveSchedule,
  onNavigate,
}: DashboardViewProps) {
  const [hoveredHour, setHoveredHour] = useState<string | null>(null);

  const topThree = useMemo(() => getTopThreeHours(rankedStats), [rankedStats]);
  const chronologicalStats = useMemo(
    () => sortHourlyChronologically(rankedStats),
    [rankedStats]
  );

  const safeIndex =
    rankedStats.length > 0
      ? Math.min(selectedRankIndex, rankedStats.length - 1)
      : 0;
  const activeStat = rankedStats[safeIndex];

  const conflictPost = useMemo(() => {
    if (!activeStat) return undefined;
    return findConflictingSchedule(
      draftContent.targetDate,
      activeStat.hour,
      existingSchedules
    );
  }, [activeStat, draftContent.targetDate, existingSchedules]);

  const maxEngagement = useMemo(() => {
    if (chronologicalStats.length === 0) return 100;
    return Math.max(...chronologicalStats.map((s) => s.avgEngagement), 1);
  }, [chronologicalStats]);

  const inspectedStat = useMemo(() => {
    if (hoveredHour) {
      return chronologicalStats.find((s) => s.hour === hoveredHour) ?? activeStat;
    }
    return activeStat;
  }, [hoveredHour, chronologicalStats, activeStat]);

  const handleShiftClick = () => {
    if (rankedStats.length === 0) return;
    const result = findNextNonConflictingIndex(
      rankedStats,
      draftContent.targetDate,
      safeIndex,
      existingSchedules
    );
    const currentConflictNote = conflictPost
      ? `Peringkat #${activeStat.rank} (${activeStat.hour}) bentrok dengan "${conflictPost.title}"`
      : `Peringkat #${activeStat.rank} (${activeStat.hour}) dilewati oleh pengguna`;
    onShiftToNextBest(result.nextIndex, [currentConflictNote, ...result.steps]);
  };

  const handleSaveClick = () => {
    if (!activeStat || conflictPost) return;
    const finalTrace =
      resolutionTrace.length > 0
        ? resolutionTrace
        : [
            `Peringkat #${activeStat.rank} (${activeStat.hour}) dipilih — Tidak ada bentrok jadwal.`,
          ];
    onSaveSchedule(activeStat, resolutionTrace.length > 0, finalTrace);
  };

  if (rankedStats.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#0B1B34]">
            Belum Ada Data Engagement untuk Dianalisis
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Masukkan minimal satu data engagement konten terlebih dahulu agar sistem dapat mengelompokkan dan menghitung rata-rata per jam.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#22B89A] hover:bg-[#1aa388] text-white font-semibold text-sm transition-colors"
          >
            Buka Input Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34]">
            Dashboard Penjadwalan
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Hasil pengelompokan rata-rata engagement per jam dan pengecekan bentrok jadwal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('input')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0B1B34] transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#0F5C6E]" />
          Ubah Data / Konten
        </button>
      </div>

      {/* Top Row: 3 Jam Engagement Tertinggi (Matching Reference UI 4) */}
      <section aria-label="3 jam engagement tertinggi">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {topThree.map((item) => {
            const rankIdx = rankedStats.findIndex((s) => s.hour === item.hour);
            const isSelected = activeStat?.hour === item.hour;
            const hasConflictOnDate = Boolean(
              findConflictingSchedule(
                draftContent.targetDate,
                item.hour,
                existingSchedules
              )
            );

            return (
              <button
                key={item.hour}
                type="button"
                onClick={() => onSelectRankIndex(rankIdx)}
                className={`text-left bg-white rounded-2xl p-5 sm:p-6 border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B89A] ${
                  isSelected
                    ? 'border-[#22B89A] ring-1 ring-[#22B89A]/30'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span>3 jam engagement tertinggi</span>
                  <span className="font-mono text-[#0F5C6E] font-semibold">
                    Peringkat #{item.rank}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F8F4] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5 text-[#22B89A]" />
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34] tabular-nums">
                    {item.hour}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>
                    Rata-rata{' '}
                    <strong className="text-[#0B1B34] font-semibold">
                      {item.avgEngagement}
                    </strong>{' '}
                    · {item.count} data
                  </span>
                  <span
                    className={`font-semibold ${
                      hasConflictOnDate ? 'text-amber-700' : 'text-[#0F5C6E]'
                    }`}
                  >
                    {hasConflictOnDate ? 'Terisi' : 'Tersedia'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Hourly Bar Chart (Left) + Conflict Check & Save (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Engagement Hourly Bar Chart (Matching Reference UI 4) */}
        <section className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1B34]">
                Grafik Rata-Rata Engagement per Jam
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik atau arahkan kursor ke batang grafik untuk melihat detail dan memilih jam.
              </p>
            </div>

            {inspectedStat && (
              <div className="text-left sm:text-right font-mono text-xs text-slate-600 tabular-nums bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
                <div className="font-bold text-[#0B1B34]">
                  Jam {inspectedStat.hour} · Skor {inspectedStat.avgEngagement}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  L: {inspectedStat.avgLikes} · K: {inspectedStat.avgComments} · S:{' '}
                  {inspectedStat.avgShares}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Bar Chart */}
          <div className="relative pt-4 pb-2">
            <div className="h-64 flex items-end gap-2 sm:gap-3 border-b border-slate-200 pb-2 px-1">
              {chronologicalStats.map((stat, idx) => {
                const heightPercent = Math.max(
                  10,
                  Math.round((stat.avgEngagement / maxEngagement) * 100)
                );
                const rankIdx = rankedStats.findIndex((s) => s.hour === stat.hour);
                const isSelected = activeStat?.hour === stat.hour;
                const baseColor = BAR_COLORS[idx % BAR_COLORS.length];

                return (
                  <button
                    key={stat.hour}
                    type="button"
                    onMouseEnter={() => setHoveredHour(stat.hour)}
                    onMouseLeave={() => setHoveredHour(null)}
                    onClick={() => onSelectRankIndex(rankIdx)}
                    className="group flex-1 h-full flex flex-col justify-end items-center focus-visible:outline-none"
                    aria-label={`Jam ${stat.hour}, rata-rata engagement ${stat.avgEngagement}`}
                  >
                    <span
                      className={`mb-1.5 font-mono text-[10px] sm:text-xs font-semibold tabular-nums transition-opacity ${
                        isSelected || hoveredHour === stat.hour
                          ? 'opacity-100 text-[#0B1B34]'
                          : 'opacity-0 group-hover:opacity-100 text-slate-500'
                      }`}
                    >
                      {stat.avgEngagement}
                    </span>

                    <div
                      className={`w-full max-w-[38px] rounded-t-md transition-all duration-150 ${
                        isSelected
                          ? 'ring-2 ring-[#0B1B34] ring-offset-2'
                          : 'opacity-90 group-hover:opacity-100'
                      }`}
                      style={{
                        height: `${heightPercent}%`,
                        backgroundColor: baseColor,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="flex items-center gap-2 sm:gap-3 px-1 pt-2">
              {chronologicalStats.map((stat) => {
                const isSelected = activeStat?.hour === stat.hour;
                return (
                  <div
                    key={`label-${stat.hour}`}
                    className={`flex-1 text-center font-mono text-[10px] sm:text-xs tabular-nums truncate ${
                      isSelected
                        ? 'font-bold text-[#0B1B34]'
                        : 'text-slate-500'
                    }`}
                  >
                    {stat.hour}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Conflict Detection & Action Panel (Matching Reference UI 4) */}
        <section className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0B1B34]">
                Cek Bentrok Jadwal
              </h2>
              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                Slot #{activeStat?.rank}
              </span>
            </div>

            {/* Target Content & Date Summary */}
            <div className="space-y-2 text-sm border-b border-slate-100 pb-4">
              <div className="text-xs text-slate-500">Konten yang dijadwalkan</div>
              <div className="font-semibold text-[#0B1B34] line-clamp-2">
                {draftContent.title || 'Konten Publikasi Terjadwal'}
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <label
                  htmlFor="dashboard-target-date"
                  className="text-xs text-slate-500 shrink-0"
                >
                  Tanggal:
                </label>
                <input
                  id="dashboard-target-date"
                  type="date"
                  value={draftContent.targetDate}
                  onChange={(e) => onUpdateDraftDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs text-[#0B1B34] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A]"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Jam pilihan saat ini</span>
                <span className="font-mono font-bold text-sm text-[#0B1B34] tabular-nums">
                  {activeStat?.hour} ({draftContent.platform})
                </span>
              </div>
            </div>

            {/* Status Block: TIDAK BENTROK vs BENTROK (Matching Reference UI 4) */}
            {conflictPost ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center space-y-1.5">
                <div className="inline-flex items-center justify-center gap-2 font-display text-xl font-extrabold tracking-wide text-amber-800">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  BENTROK JADWAL
                </div>
                <p className="text-xs text-amber-800/90 leading-relaxed">
                  Jam <span className="font-mono font-bold">{activeStat?.hour}</span> pada{' '}
                  {formatIndonesianDate(draftContent.targetDate)} sudah diisi oleh{' '}
                  <strong>&ldquo;{conflictPost.title}&rdquo;</strong>.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#22B89A]/15 border border-[#22B89A]/35 p-4 text-center space-y-1.5">
                <div className="inline-flex items-center justify-center gap-2 font-display text-xl font-extrabold tracking-wide text-[#0F5C6E]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#22B89A]" />
                  TIDAK BENTROK
                </div>
                <p className="text-xs text-[#0F5C6E] leading-relaxed">
                  Jam <span className="font-mono font-bold">{activeStat?.hour}</span> pada{' '}
                  {formatIndonesianDate(draftContent.targetDate)} tersedia dan siap disimpan.
                </p>
              </div>
            )}

            {/* Resolution Trace */}
            {resolutionTrace.length > 0 && (
              <div className="text-xs text-slate-600 space-y-1 pt-1">
                <div className="font-semibold text-[#0B1B34]">
                  Riwayat Pergeseran Jam:
                </div>
                <ul className="space-y-1 list-disc list-inside text-slate-600">
                  {resolutionTrace.slice(-3).map((step, i) => (
                    <li key={i} className="leading-snug">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={handleShiftClick}
              className="w-full py-3 px-4 rounded-xl bg-[#0F5C6E] hover:bg-[#0B1B34] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ArrowRightLeft className="w-4 h-4 shrink-0" />
              Geser ke Jam Terbaik Berikutnya
            </button>

            <button
              type="button"
              onClick={handleSaveClick}
              disabled={Boolean(conflictPost)}
              className={`w-full py-3 px-4 rounded-xl font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                conflictPost
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#22B89A] hover:bg-[#1aa388] text-white'
              }`}
            >
              <CalendarCheck2 className="w-4 h-4 shrink-0" />
              Simpan Jadwal Posting
            </button>
          </div>
        </section>
      </div>

      {/* Grouped Data Proof Table (Steps 3, 4, 5 of Flowchart) */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1B34]">
              Rincian Pengelompokan & Rata-Rata per Jam
            </h2>
            <p className="text-xs text-slate-500">
              Urutan peringkat dari rata-rata engagement tertinggi hingga terendah. Klik baris untuk memilih jam tersebut.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {rankedStats.length} kelompok jam
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3">Peringkat</th>
                <th className="py-2.5 px-3">Jam Posting</th>
                <th className="py-2.5 px-3 text-right">Jumlah Konten</th>
                <th className="py-2.5 px-3 text-right">Rata-rata Like</th>
                <th className="py-2.5 px-3 text-right">Rata-rata Komentar</th>
                <th className="py-2.5 px-3 text-right">Rata-rata Share</th>
                <th className="py-2.5 px-3 text-right">Rata-rata Engagement</th>
                <th className="py-2.5 pl-3 text-right">Status Tanggal Ini</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rankedStats.map((stat, idx) => {
                const isSelected = activeStat?.hour === stat.hour;
                const isOccupied = Boolean(
                  findConflictingSchedule(
                    draftContent.targetDate,
                    stat.hour,
                    existingSchedules
                  )
                );

                return (
                  <tr
                    key={stat.hour}
                    onClick={() => onSelectRankIndex(idx)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E6F8F4]/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono font-semibold text-[#0F5C6E] tabular-nums">
                      #{stat.rank}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#0B1B34] tabular-nums">
                      {stat.hour}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {stat.count}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {stat.avgLikes}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {stat.avgComments}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {stat.avgShares}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[#0B1B34] tabular-nums">
                      {stat.avgEngagement}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-xs font-semibold">
                      {isOccupied ? (
                        <span className="text-amber-700">Bentrok / Terisi</span>
                      ) : (
                        <span className="text-[#0F5C6E]">Tersedia</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
