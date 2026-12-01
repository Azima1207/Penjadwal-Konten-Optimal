import React, { useState } from 'react';
import { ArrowDown, CornerUpLeft, ExternalLink, Image as ImageIcon } from 'lucide-react';
import {
  AppView,
  DraftContent,
  HourlyGroupStat,
  ScheduledPost,
} from '../types/scheduling';
import {
  findConflictingSchedule,
  getTopThreeHours,
} from '../utils/schedulerAlgorithm';

interface FlowchartViewProps {
  totalRecords: number;
  rankedStats: HourlyGroupStat[];
  draftContent: DraftContent;
  selectedRankIndex: number;
  existingSchedules: ScheduledPost[];
  onNavigate: (view: AppView) => void;
}

export function FlowchartView({
  totalRecords,
  rankedStats,
  draftContent,
  selectedRankIndex,
  existingSchedules,
  onNavigate,
}: FlowchartViewProps) {
  const [showOriginalImage, setShowOriginalImage] = useState(false);

  const topThree = getTopThreeHours(rankedStats);
  const safeIdx =
    rankedStats.length > 0
      ? Math.min(selectedRankIndex, rankedStats.length - 1)
      : 0;
  const activeStat = rankedStats[safeIdx];
  const hasConflict = activeStat
    ? Boolean(
        findConflictingSchedule(
          draftContent.targetDate,
          activeStat.hour,
          existingSchedules
        )
      )
    : false;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1B34]">
            Alur Algoritma Penjadwalan
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Visualisasi interaktif langkah demi langkah dari flowchart ke sistem kerja nyata PostPulse. Klik tahapan mana saja untuk langsung mencobanya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowOriginalImage((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0B1B34] transition-colors whitespace-nowrap shrink-0"
        >
          <ImageIcon className="w-4 h-4 text-[#0F5C6E]" />
          {showOriginalImage
            ? 'Sembunyikan Gambar Flowchart Asli'
            : 'Lihat Gambar Flowchart Asli'}
        </button>
      </div>

      {/* Optional Original Flowchart Image Preview */}
      {showOriginalImage && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Referensi Flowchart Kelompok (Yoseva Chelsy · Rafa Zidan · Zidane Herlino)</span>
          </div>
          <div className="rounded-xl overflow-hidden bg-[#121212] flex justify-center p-4">
            <img
              src="/assets/aistudio/Flowchart_Yoseva_Rafa_Zidane.drawio_b6fc8c97.png"
              alt="Flowchart Penjadwalan Konten Optimal oleh Yoseva Chelsy, Rafa Zidan, dan Zidane Herlino"
              referrerPolicy="no-referrer"
              className="max-h-[560px] w-auto object-contain"
            />
          </div>
        </div>
      )}

      {/* Interactive Live Flowchart Diagram */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10">
        <div className="max-w-2xl mx-auto flex flex-col items-center">
          {/* 1. Mulai */}
          <div className="px-8 py-2.5 rounded-full bg-[#0B1B34] text-white font-display font-bold text-sm">
            Mulai
          </div>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 2. Input Engagement */}
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-[#22B89A]/50 bg-[#E6F8F4]/50 hover:bg-[#E6F8F4] transition-colors group"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#0F5C6E]">
              <span>Input Data</span>
              <span className="inline-flex items-center gap-1 font-semibold group-hover:underline">
                {totalRecords} data aktif <ExternalLink className="w-3 h-3" />
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Masukkan data engagement konten (jam posting, like, komentar, share)
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 3. Kelompokkan data berdasarkan jam posting */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#22B89A] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>Proses 1</span>
              <span className="text-[#0B1B34] font-semibold tabular-nums">
                {rankedStats.length} kelompok jam terbentuk
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Kelompokkan data berdasarkan jam posting
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 4. Hitung rata-rata engagement tiap jam */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#22B89A] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>Proses 2</span>
              <span className="text-[#0F5C6E] font-semibold tabular-nums">
                Tertinggi: {rankedStats[0]?.avgEngagement ?? 0}
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Hitung rata-rata engagement tiap jam
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 5. Pilih 3 jam dengan engagement tertinggi */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#22B89A] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>Proses 3</span>
              <span className="text-[#0B1B34] font-semibold tabular-nums">
                {topThree.map((t) => t.hour).join(' · ') || 'Belum ada'}
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Pilih 3 jam dengan engagement tertinggi
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 6. Masukkan konten yang akan diposting */}
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-[#22B89A]/50 bg-[#E6F8F4]/50 hover:bg-[#E6F8F4] transition-colors"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#0F5C6E]">
              <span>Input Konten</span>
              <span className="truncate max-w-[200px] font-semibold">
                {draftContent.title || 'Siap diisi'}
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Masukkan konten yang akan diposting
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 7. Decision Diamond & Loop Branch */}
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center my-1">
            <div className="md:col-span-7">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className={`w-full text-left px-6 py-4 rounded-xl border transition-colors ${
                  hasConflict
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-[#0F5C6E] border-[#0F5C6E] text-white'
                }`}
              >
                <div
                  className={`text-xs font-mono ${
                    hasConflict ? 'text-amber-800' : 'text-teal-100'
                  }`}
                >
                  Keputusan · Cek Slot {activeStat?.hour ?? '-'} ({draftContent.targetDate})
                </div>
                <div className="mt-1 font-display font-bold text-sm sm:text-base">
                  Jam terpilih bentrok dengan jadwal lain?
                </div>
                <div
                  className={`mt-1 text-xs font-semibold ${
                    hasConflict ? 'text-amber-900' : 'text-[#22B89A]'
                  }`}
                >
                  Status saat ini: {hasConflict ? 'YA (Bentrok)' : 'TIDAK (Aman)'}
                </div>
              </button>
            </div>

            <div className="md:col-span-5">
              <div className="px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-amber-700 font-semibold">
                  <span>Jika YA →</span>
                  <CornerUpLeft className="w-3.5 h-3.5" />
                </div>
                <div className="font-display font-bold text-sm text-[#0B1B34]">
                  Geser ke jam terbaik berikutnya
                </div>
                <p className="text-xs text-slate-500">
                  Mengecek ulang peringkat berikutnya hingga menemukan jam yang bebas bentrok.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0F5C6E] my-2">
            <ArrowDown className="w-4 h-4 text-slate-400" />
            <span>Jika TIDAK</span>
          </div>

          {/* 8. Simpan jadwal posting */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#22B89A] transition-colors"
          >
            <div className="text-xs font-mono text-slate-500">Proses Simpan</div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Simpan jadwal posting
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 9. Tampilkan jadwal posting optimal */}
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="w-full max-w-md text-left px-6 py-4 rounded-xl border border-[#22B89A]/50 bg-[#E6F8F4]/50 hover:bg-[#E6F8F4] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#0F5C6E]">
              <span>Output</span>
              <span className="font-semibold tabular-nums">
                {existingSchedules.length} jadwal tersimpan
              </span>
            </div>
            <div className="mt-1 font-display font-bold text-[#0B1B34] text-sm sm:text-base">
              Tampilkan jadwal posting optimal
            </div>
          </button>
          <ArrowDown className="w-5 h-5 text-slate-400 my-2" />

          {/* 10. Selesai */}
          <div className="px-8 py-2.5 rounded-full bg-[#22B89A] text-white font-display font-bold text-sm">
            Selesai
          </div>
        </div>
      </section>

      {/* Team Attribution Card */}
      <section className="border-t border-slate-200/80 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600">
        <div>
          <span className="font-display font-bold text-[#0B1B34]">
            Tim Penyusun Flowchart & Konsep:
          </span>{' '}
          <span>Yoseva Chelsy · Rafa Zidan · Zidane Herlino</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('input')}
          className="text-sm font-semibold text-[#0F5C6E] hover:text-[#22B89A] transition-colors whitespace-nowrap shrink-0"
        >
          Mulai Jalankan Algoritma →
        </button>
      </section>
    </div>
  );
}
