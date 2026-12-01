import React, { useMemo, useState } from 'react';
import { Plus, Trash2, RotateCcw, ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  DraftContent,
  EngagementRecord,
  FormulaMode,
  PlatformType,
} from '../types/scheduling';
import { PRESET_DATASETS } from '../data/presets';
import {
  calculateEngagementScore,
  normalizeHourFormat,
} from '../utils/schedulerAlgorithm';

interface InputDataViewProps {
  records: EngagementRecord[];
  draftContent: DraftContent;
  formulaMode: FormulaMode;
  groupByFullHour: boolean;
  onAddRecord: (record: Omit<EngagementRecord, 'id'>) => void;
  onDeleteRecord: (id: string) => void;
  onLoadPreset: (presetId: string) => void;
  onClearRecords: () => void;
  onUpdateDraft: (draft: DraftContent) => void;
  onChangeFormula: (mode: FormulaMode) => void;
  onChangeGroupByFullHour: (value: boolean) => void;
  onProcessData: () => void;
}

const PLATFORMS: PlatformType[] = [
  'Instagram',
  'TikTok',
  'X / Twitter',
  'LinkedIn',
  'YouTube',
];

export function InputDataView({
  records,
  draftContent,
  formulaMode,
  groupByFullHour,
  onAddRecord,
  onDeleteRecord,
  onLoadPreset,
  onClearRecords,
  onUpdateDraft,
  onChangeFormula,
  onChangeGroupByFullHour,
  onProcessData,
}: InputDataViewProps) {
  const [hour, setHour] = useState('09:00');
  const [likes, setLikes] = useState('320');
  const [comments, setComments] = useState('40');
  const [shares, setShares] = useState('32');
  const [entryPlatform, setEntryPlatform] = useState<PlatformType>('Instagram');
  const [entryNote, setEntryNote] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterHour, setFilterHour] = useState('');

  const liveScore = useMemo(() => {
    return calculateEngagementScore(
      Number(likes) || 0,
      Number(comments) || 0,
      Number(shares) || 0,
      formulaMode
    );
  }, [likes, comments, shares, formulaMode]);

  const handleAddEngagementEntry = () => {
    setErrorMsg(null);
    const parsedLikes = Number(likes);
    const parsedComments = Number(comments);
    const parsedShares = Number(shares);

    if (!hour.trim()) {
      setErrorMsg('Jam posting wajib diisi.');
      return;
    }

    if (
      Number.isNaN(parsedLikes) ||
      Number.isNaN(parsedComments) ||
      Number.isNaN(parsedShares) ||
      parsedLikes < 0 ||
      parsedComments < 0 ||
      parsedShares < 0
    ) {
      setErrorMsg('Nilai like, komentar, dan share harus berupa angka 0 atau lebih.');
      return;
    }

    const normalized = normalizeHourFormat(hour, false);
    onAddRecord({
      hour: normalized,
      likes: Math.round(parsedLikes),
      comments: Math.round(parsedComments),
      shares: Math.round(parsedShares),
      platform: entryPlatform,
      note: entryNote.trim() || undefined,
    });

    setFeedbackMsg(
      `Data jam ${normalized} (skor ${calculateEngagementScore(
        Math.round(parsedLikes),
        Math.round(parsedComments),
        Math.round(parsedShares),
        formulaMode
      )}) berhasil ditambahkan ke dataset.`
    );
    setEntryNote('');
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const handleProcessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (records.length === 0) {
      const parsedLikes = Number(likes) || 0;
      const parsedComments = Number(comments) || 0;
      const parsedShares = Number(shares) || 0;

      if (parsedLikes + parsedComments + parsedShares <= 0) {
        setErrorMsg(
          'Tambahkan minimal 1 data engagement atau pilih preset contoh sebelum memproses.'
        );
        return;
      }

      onAddRecord({
        hour: normalizeHourFormat(hour, false),
        likes: Math.round(parsedLikes),
        comments: Math.round(parsedComments),
        shares: Math.round(parsedShares),
        platform: entryPlatform,
        note: entryNote.trim() || 'Data input awal',
      });
    }

    if (!draftContent.title.trim()) {
      onUpdateDraft({
        ...draftContent,
        title: 'Konten Publikasi Terjadwal',
      });
    }

    onProcessData();
  };

  const filteredRecords = useMemo(() => {
    const query = filterHour.trim().toLowerCase();
    if (!query) return records;
    return records.filter(
      (rec) =>
        rec.hour.toLowerCase().includes(query) ||
        rec.platform.toLowerCase().includes(query) ||
        (rec.note ?? '').toLowerCase().includes(query)
    );
  }, [records, filterHour]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Page Title & Quick Preset Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34]">
            Input Data Engagement
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Masukkan riwayat performa postingan dan siapkan konten yang ingin dijadwalkan. Data ini akan dikelompokkan per jam untuk mencari 3 waktu terbaik.
          </p>
        </div>

        {/* Preset Dataset Switcher */}
        <div className="flex flex-col sm:items-end gap-2">
          <span className="text-xs font-medium text-slate-500">
            Muat Data Contoh Siap Pakai
          </span>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
            {PRESET_DATASETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onLoadPreset(preset.id);
                  setFeedbackMsg(`Dataset "${preset.label}" berhasil dimuat.`);
                  setTimeout(() => setFeedbackMsg(null), 3000);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 hover:bg-white hover:text-[#0B1B34] hover:shadow-xs transition-all whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status Notification */}
      {feedbackMsg && (
        <div
          role="status"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#E6F8F4] text-[#0F5C6E] text-sm font-medium border border-[#22B89A]/30"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#22B89A]" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 text-red-700 text-sm font-medium border border-red-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Main Two-Column Form Card (Matching Reference UI 2) */}
      <form
        onSubmit={handleProcessSubmit}
        className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {/* Left Column: Input Data Engagement */}
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0B1B34]">
                1. Data Performa Konten Lama
              </h2>
              <span className="font-mono text-xs font-semibold text-[#0F5C6E] tabular-nums">
                Skor: {liveScore}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="input-jam-posting"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Jam Posting
                </label>
                <input
                  id="input-jam-posting"
                  type="time"
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="input-platform-history"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Platform
                </label>
                <select
                  id="input-platform-history"
                  value={entryPlatform}
                  onChange={(e) => setEntryPlatform(e.target.value as PlatformType)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="input-like"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Like
                </label>
                <input
                  id="input-like"
                  type="number"
                  min={0}
                  value={likes}
                  onChange={(e) => setLikes(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] font-mono text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="input-komentar"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Komentar
                </label>
                <input
                  id="input-komentar"
                  type="number"
                  min={0}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] font-mono text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="input-share"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Share
                </label>
                <input
                  id="input-share"
                  type="number"
                  min={0}
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] font-mono text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="input-catatan"
                className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
              >
                Catatan Singkat Konten (Opsional)
              </label>
              <input
                id="input-catatan"
                type="text"
                value={entryNote}
                onChange={(e) => setEntryNote(e.target.value)}
                placeholder="Contoh: Poster info seminar kampus"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={handleAddEngagementEntry}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#0F5C6E]/30 bg-[#E6F8F4]/60 hover:bg-[#E6F8F4] text-[#0F5C6E] font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Tambah Baris ke Dataset ({records.length} tersimpan)
            </button>
          </div>

          {/* Right Column: Konten yang Akan Diposting */}
          <div className="space-y-5 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0B1B34]">
                2. Konten yang Akan Diposting
              </h2>
              <span className="text-xs text-slate-500">Langkah 6 Flowchart</span>
            </div>

            <div>
              <label
                htmlFor="draft-title"
                className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
              >
                Judul / Topik Konten
              </label>
              <input
                id="draft-title"
                type="text"
                value={draftContent.title}
                onChange={(e) =>
                  onUpdateDraft({ ...draftContent, title: e.target.value })
                }
                placeholder="Contoh: Open Recruitment Panitia Acara"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="draft-date"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Tanggal Tayang
                </label>
                <input
                  id="draft-date"
                  type="date"
                  value={draftContent.targetDate}
                  onChange={(e) =>
                    onUpdateDraft({ ...draftContent, targetDate: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] font-mono text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="draft-platform"
                  className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
                >
                  Platform Target
                </label>
                <select
                  id="draft-platform"
                  value={draftContent.platform}
                  onChange={(e) =>
                    onUpdateDraft({
                      ...draftContent,
                      platform: e.target.value as PlatformType,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <label
                htmlFor="draft-caption"
                className="block text-sm font-semibold text-[#0B1B34] mb-1.5"
              >
                Isi / Caption Konten
              </label>
              <textarea
                id="draft-caption"
                rows={4}
                value={draftContent.caption}
                onChange={(e) =>
                  onUpdateDraft({ ...draftContent, caption: e.target.value })
                }
                placeholder="Tulis caption atau ringkasan materi konten yang siap dipublikasikan..."
                className="w-full flex-1 px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[#0B1B34] text-sm leading-relaxed resize-y focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Formula & Grouping Options */}
        <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">Rumus Engagement:</span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => onChangeFormula('simple')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    formulaMode === 'simple'
                      ? 'bg-white text-[#0B1B34] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1B34]'
                  }`}
                >
                  Total (L + K + S)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFormula('weighted')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    formulaMode === 'weighted'
                      ? 'bg-white text-[#0B1B34] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1B34]'
                  }`}
                >
                  Berbobot (L + 2K + 3S)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">Pengelompokan:</span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => onChangeGroupByFullHour(false)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    !groupByFullHour
                      ? 'bg-white text-[#0B1B34] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1B34]'
                  }`}
                >
                  Sesuai Slot (HH:MM)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGroupByFullHour(true)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    groupByFullHour
                      ? 'bg-white text-[#0B1B34] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1B34]'
                  }`}
                >
                  Per Jam Penuh (HH:00)
                </button>
              </div>
            </div>
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            Total data siap dihitung: {records.length} postingan
          </span>
        </div>

        {/* Full-Width Primary Button matching Reference UI 2 */}
        <button
          type="submit"
          className="w-full py-4 px-6 rounded-xl bg-[#22B89A] hover:bg-[#1aa388] active:scale-[0.995] text-white font-display font-bold text-base tracking-wide inline-flex items-center justify-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1B34]"
        >
          PROSES DATA & LIHAT JAM OPTIMAL
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

      {/* Dataset Table */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1B34]">
              Dataset Engagement Masuk ({records.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Seluruh baris di bawah ini dikelompokkan berdasarkan jam posting untuk mencari rata-rata tertinggi.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="search"
              value={filterHour}
              onChange={(e) => setFilterHour(e.target.value)}
              placeholder="Cari jam atau catatan..."
              aria-label="Cari data engagement"
              className="px-3.5 py-2 rounded-xl bg-[#F1F5F9] border border-slate-200 text-sm text-[#0B1B34] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22B89A] w-48 sm:w-56"
            />
            {records.length > 0 && (
              <button
                type="button"
                onClick={onClearRecords}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Kosongkan
              </button>
            )}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl space-y-3">
            <p className="text-sm text-slate-600">
              {records.length === 0
                ? 'Belum ada data engagement. Tambah baris baru di formulir atau muat data contoh di kanan atas.'
                : 'Tidak ada data yang cocok dengan kata kunci pencarian.'}
            </p>
            {records.length === 0 && (
              <button
                type="button"
                onClick={() => onLoadPreset('humas-kampus')}
                className="px-4 py-2 rounded-xl bg-[#0F5C6E] text-white text-xs font-semibold hover:bg-[#0B1B34] transition-colors"
              >
                Muat Dataset Humas Kampus
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Jam</th>
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3">Catatan</th>
                  <th className="py-2.5 px-3 text-right">Like</th>
                  <th className="py-2.5 px-3 text-right">Komentar</th>
                  <th className="py-2.5 px-3 text-right">Share</th>
                  <th className="py-2.5 px-3 text-right">Skor Total</th>
                  <th className="py-2.5 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => {
                  const score = calculateEngagementScore(
                    rec.likes,
                    rec.comments,
                    rec.shares,
                    formulaMode
                  );
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-2.5 pr-4 font-mono font-semibold text-[#0B1B34] tabular-nums whitespace-nowrap">
                        {rec.hour}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                        {rec.platform}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 max-w-[220px] truncate">
                        {rec.note || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {rec.likes}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {rec.comments}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {rec.shares}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#0F5C6E] tabular-nums">
                        {score}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          aria-label={`Hapus data jam ${rec.hour}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
