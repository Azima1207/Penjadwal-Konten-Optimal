import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Trash2,
  Check,
  CalendarPlus,
} from 'lucide-react';
import { AppView, PlatformType, ScheduledPost } from '../types/scheduling';
import { formatIndonesianDate } from '../utils/schedulerAlgorithm';
import { OptimalCalendarIllustration } from './BrandIllustrations';

interface ScheduleViewProps {
  schedules: ScheduledPost[];
  lastSavedSchedule: ScheduledPost | null;
  onDismissConfirmation: () => void;
  onToggleStatus: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
  onTestConflictWithDate: (date: string) => void;
  onNavigate: (view: AppView) => void;
}

const PLATFORM_FILTERS: ('Semua' | PlatformType)[] = [
  'Semua',
  'Instagram',
  'TikTok',
  'X / Twitter',
  'LinkedIn',
  'YouTube',
];

export function ScheduleView({
  schedules,
  lastSavedSchedule,
  onDismissConfirmation,
  onToggleStatus,
  onDeleteSchedule,
  onTestConflictWithDate,
  onNavigate,
}: ScheduleViewProps) {
  const [platformFilter, setPlatformFilter] = useState<'Semua' | PlatformType>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredSchedules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...schedules]
      .sort((a, b) => {
        const dateCmp = a.date.localeCompare(b.date);
        if (dateCmp !== 0) return dateCmp;
        return a.hour.localeCompare(b.hour);
      })
      .filter((item) => {
        const matchesPlatform =
          platformFilter === 'Semua' || item.platform === platformFilter;
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.caption.toLowerCase().includes(query) ||
          item.hour.includes(query);
        return matchesPlatform && matchesQuery;
      });
  }, [schedules, platformFilter, searchQuery]);

  const handleCopyCaption = async (post: ScheduledPost) => {
    const text = `${post.title}\n\n${post.caption}\n\nJadwal: ${formatIndonesianDate(
      post.date
    )} pukul ${post.hour} (${post.platform})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setExportNotice('Gagal menyalin ke clipboard pada browser ini.');
      setTimeout(() => setExportNotice(null), 2500);
    }
  };

  const handleExportCsv = () => {
    if (schedules.length === 0) return;
    const headers = [
      'Tanggal',
      'Jam',
      'Platform',
      'Judul Konten',
      'Caption',
      'Rata-rata Engagement',
      'Peringkat Jam',
      'Status',
    ];
    const escapeCsv = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows = filteredSchedules.map((s) =>
      [
        s.date,
        s.hour,
        s.platform,
        s.title,
        s.caption,
        s.avgEngagement,
        `#${s.rankUsed}`,
        s.status,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jadwal-postpulse-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('File CSV jadwal berhasil diunduh.');
    setTimeout(() => setExportNotice(null), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Confirmation Panel (Matching Reference UI 3 when a schedule was just saved) */}
      {lastSavedSchedule && (
        <section
          aria-label="Konfirmasi Jadwal Optimal"
          className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 text-center space-y-6"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34]">
            Jadwal Posting Optimal
          </h1>

          {/* Clean single-row confirmation box matching Reference UI 3 */}
          <div className="max-w-lg mx-auto flex items-center justify-between gap-4 px-5 py-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-left">
              <div className="text-sm sm:text-base font-semibold text-[#0B1B34]">
                Simpan Jadwal Posting
              </div>
              <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {formatIndonesianDate(lastSavedSchedule.date)} · {lastSavedSchedule.hour} ·{' '}
                {lastSavedSchedule.platform}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#22B89A]/15 text-[#0F5C6E] font-display text-xs font-bold tracking-wide shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22B89A]" />
              TIDAK BENTROK
            </span>
          </div>

          <div className="flex justify-center py-1">
            <OptimalCalendarIllustration className="w-36 h-28" />
          </div>

          <div className="max-w-md mx-auto space-y-3">
            <button
              type="button"
              onClick={onDismissConfirmation}
              className="w-full py-3.5 px-8 rounded-full bg-[#22B89A] hover:bg-[#1aa388] text-white font-display font-bold text-base tracking-wide transition-colors"
            >
              SELESAI
            </button>

            <button
              type="button"
              onClick={() => onTestConflictWithDate(lastSavedSchedule.date)}
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-[#0F5C6E] hover:text-[#0B1B34] transition-colors"
            >
              Jadwalkan konten lain di tanggal ini (uji deteksi bentrok) →
            </button>
          </div>
        </section>
      )}

      {/* Main Schedule Directory Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          {!lastSavedSchedule && (
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34]">
              Jadwal Posting Optimal
            </h1>
          )}
          {lastSavedSchedule && (
            <h2 className="font-display text-2xl font-bold text-[#0B1B34]">
              Daftar Jadwal Tersimpan
            </h2>
          )}
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            Kelola seluruh agenda publikasi yang sudah lolos pengecekan bentrok jam.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSchedules.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0B1B34] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#0F5C6E]" />
            Unduh CSV
          </button>

          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22B89A] hover:bg-[#1aa388] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Tambah Jadwal
          </button>
        </div>
      </div>

      {exportNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-[#E6F8F4] text-[#0F5C6E] text-sm font-medium border border-[#22B89A]/30"
        >
          {exportNotice}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70"
          role="tablist"
          aria-label="Filter platform jadwal"
        >
          {PLATFORM_FILTERS.map((platform) => {
            const active = platformFilter === platform;
            return (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPlatformFilter(platform)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#0B1B34] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1B34]'
                }`}
              >
                {platform}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari judul atau jam..."
          aria-label="Cari jadwal posting"
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-[#0B1B34] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22B89A] w-full md:w-64"
        />
      </div>

      {/* Schedules List */}
      {filteredSchedules.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <p className="text-sm text-slate-600">
            {schedules.length === 0
              ? 'Belum ada jadwal posting yang tersimpan.'
              : 'Tidak ada jadwal yang sesuai dengan filter saat ini.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#22B89A] hover:bg-[#1aa388] text-white text-sm font-semibold transition-colors"
          >
            Buat Jadwal Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSchedules.map((post) => {
            const isPosted = post.status === 'Sudah Diposting';
            return (
              <article
                key={post.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span className="font-mono font-bold text-sm text-[#0B1B34]">
                      {post.hour}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">
                      {formatIndonesianDate(post.date)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Peringkat #{post.rankUsed} (Rata-rata {post.avgEngagement})
                    </span>
                    {post.conflictResolved && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0F5C6E] font-medium">
                          Digeser otomatis agar tidak bentrok
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0B1B34]">
                    {post.title}
                  </h3>

                  {post.caption && (
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {post.caption}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(post.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isPosted
                        ? 'bg-[#E6F8F4] border-[#22B89A]/40 text-[#0F5C6E]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {isPosted ? 'Sudah Diposting' : 'Tandai Selesai'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTestConflictWithDate(post.date)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    title="Tambah jadwal lain di tanggal yang sama untuk menguji fitur geser jam"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#0F5C6E]" />
                    Tambah di Tanggal Ini
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyCaption(post)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0B1B34] hover:bg-slate-50 transition-colors"
                    aria-label={`Salin caption ${post.title}`}
                    title="Salin caption & jadwal"
                  >
                    {copiedId === post.id ? (
                      <Check className="w-4 h-4 text-[#22B89A]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSchedule(post.id)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                    aria-label={`Hapus jadwal ${post.title}`}
                    title="Hapus jadwal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
