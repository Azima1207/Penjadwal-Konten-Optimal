import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AppView } from '../types/scheduling';
import {
  AnalyticsIllustration,
  SmartScheduleIllustration,
} from './BrandIllustrations';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  totalRecords: number;
  totalSchedules: number;
  topHourLabel: string;
}

export function HomeView({
  onNavigate,
  totalRecords,
  totalSchedules,
  topHourLabel,
}: HomeViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-16">
      {/* Hero Section (Inspired by Reference UI 5) */}
      <section className="text-center max-w-2xl mx-auto">
        <h1
          className="font-display font-extrabold tracking-tight text-[#0B1B34] leading-[1.12] [text-wrap:balance]"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
        >
          Penjadwalan Konten Optimal
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto">
          Algoritma penjadwalan posting media sosial humas. Temukan jam tayang terbaik dari data interaksi dan hindari jadwal bentrok secara otomatis.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center justify-center gap-2 px-9 py-3.5 rounded-full bg-[#22B89A] hover:bg-[#1aa388] active:scale-[0.99] text-white font-display font-bold text-base tracking-wide transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1B34]"
          >
            Mulai Sekarang
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('flowchart')}
            className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#0F5C6E] hover:text-[#0B1B34] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            Lihat Alur Flowchart
          </button>
        </div>

        {/* Clean unboxed live summary metadata */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 tabular-nums">
          <span>{totalRecords} data engagement aktif</span>
          <span aria-hidden="true">·</span>
          <span>Jam terkuat saat ini: {topHourLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{totalSchedules} jadwal tersimpan</span>
        </div>
      </section>

      {/* Two Primary Feature Cards (Matching Reference UI 5) */}
      <section className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="group text-left bg-white border border-slate-200/90 hover:border-[#22B89A]/60 rounded-2xl p-8 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B89A]"
        >
          <div className="flex flex-col items-center text-center">
            <AnalyticsIllustration className="w-24 h-20 mb-5 transition-transform duration-150 group-hover:-translate-y-0.5" />
            <h2 className="font-display text-xl font-bold text-[#0B1B34]">
              Analisis Engagement
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-sm">
              Kelompokkan data like, komentar, dan share berdasarkan jam posting, lalu hitung rata-rata otomatis untuk memilih 3 jam dengan performa tertinggi.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C6E] group-hover:text-[#22B89A] transition-colors">
              Buka Dashboard Grafik
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('schedule')}
          className="group text-left bg-white border border-slate-200/90 hover:border-[#22B89A]/60 rounded-2xl p-8 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B89A]"
        >
          <div className="flex flex-col items-center text-center">
            <SmartScheduleIllustration className="w-24 h-20 mb-5 transition-transform duration-150 group-hover:-translate-y-0.5" />
            <h2 className="font-display text-xl font-bold text-[#0B1B34]">
              Penjadwalan Pintar
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-sm">
              Cek otomatis apakah jam pilihan bentrok dengan jadwal lain. Jika bentrok, sistem menggeser ke jam terbaik berikutnya sebelum menyimpan jadwal.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C6E] group-hover:text-[#22B89A] transition-colors">
              Lihat Daftar Jadwal
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </button>
      </section>

      {/* Simple 3-Step Workflow Guide for Everyone */}
      <section className="mt-16 pt-10 border-t border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1B34]">
              Cara Pakai dalam 3 Langkah
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Dirancang ringkas agar langsung bisa digunakan oleh tim humas, mahasiswa, UKM, maupun kreator konten.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="text-sm font-semibold text-[#0F5C6E] hover:text-[#22B89A] transition-colors whitespace-nowrap shrink-0"
          >
            Coba Masukkan Data →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-[#22B89A] tabular-nums">
              01. Input & Preset Data
            </span>
            <h3 className="font-display text-base font-bold text-[#0B1B34]">
              Masukkan Riwayat Engagement
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Isi jam posting, like, komentar, dan share dari konten terdahulu, atau pakai data contoh Humas Kampus, Kreator, dan UMKM.
            </p>
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-[#22B89A] tabular-nums">
              02. Proses Pengelompokan
            </span>
            <h3 className="font-display text-base font-bold text-[#0B1B34]">
              Temukan 3 Jam Tertinggi
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Aplikasi mengelompokkan data berdasarkan jam, menghitung rata-rata tiap jam, lalu menampilkan grafik batang dan peringkat Top 3.
            </p>
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-[#22B89A] tabular-nums">
              03. Cek Bentrok & Simpan
            </span>
            <h3 className="font-display text-base font-bold text-[#0B1B34]">
              Jadwal Optimal Siap Tayang
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Jika jam teratas sudah dipakai postingan lain, klik satu tombol untuk menggeser ke jam terbaik berikutnya dan simpan jadwalmu.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
