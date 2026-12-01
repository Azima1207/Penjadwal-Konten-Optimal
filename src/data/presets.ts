import { PresetDataset, ScheduledPost } from '../types/scheduling';

export function getTodayIsoDate(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const PRESET_DATASETS: PresetDataset[] = [
  {
    id: 'humas-kampus',
    label: 'Humas Kampus & Organisasi',
    description: 'Data postingan informasi kegiatan mahasiswa, pengumuman beasiswa, dan publikasi acara kampus.',
    sampleDraft: {
      title: 'Pengumuman Open Recruitment Panitia Festival Kampus',
      caption:
        'Pendaftaran panitia resmi dibuka sampai Jumat ini. Cek syarat divisi acara, publikasi, dan dokumentasi melalui tautan di bio.',
      platform: 'Instagram',
      targetDate: getTodayIsoDate(0),
    },
    records: [
      { id: 'h-1', hour: '07:00', likes: 92, comments: 10, shares: 8, platform: 'Instagram', note: 'Quotes pagi mahasiswa' },
      { id: 'h-2', hour: '08:00', likes: 135, comments: 14, shares: 11, platform: 'Instagram', note: 'Info jadwal KRS' },
      { id: 'h-3', hour: '09:00', likes: 410, comments: 54, shares: 48, platform: 'Instagram', note: 'Info beasiswa semester ganjil' },
      { id: 'h-4', hour: '09:00', likes: 385, comments: 49, shares: 44, platform: 'Instagram', note: 'Pengumuman libur akademik' },
      { id: 'h-5', hour: '10:00', likes: 215, comments: 22, shares: 19, platform: 'Instagram', note: 'Recap seminar nasional' },
      { id: 'h-6', hour: '11:00', likes: 195, comments: 18, shares: 14, platform: 'X / Twitter', note: 'Utas panduan magang' },
      { id: 'h-7', hour: '12:30', likes: 365, comments: 42, shares: 37, platform: 'Instagram', note: 'Poster lomba karya tulis' },
      { id: 'h-8', hour: '12:30', likes: 340, comments: 39, shares: 33, platform: 'TikTok', note: 'Vlogs suasana kantin & UKM' },
      { id: 'h-9', hour: '14:00', likes: 170, comments: 16, shares: 12, platform: 'LinkedIn', note: 'Artikel prestasi alumni' },
      { id: 'h-10', hour: '15:00', likes: 188, comments: 19, shares: 15, platform: 'Instagram', note: 'Highlight UKM Basket' },
      { id: 'h-11', hour: '16:00', likes: 245, comments: 28, shares: 22, platform: 'Instagram', note: 'Jadwal bimbingan tugas akhir' },
      { id: 'h-12', hour: '17:00', likes: 260, comments: 31, shares: 24, platform: 'TikTok', note: 'Tips manajemen waktu kuliah' },
      { id: 'h-13', hour: '19:00', likes: 330, comments: 37, shares: 29, platform: 'Instagram', note: 'Live Q&A pendaftaran Maba' },
      { id: 'h-14', hour: '19:00', likes: 315, comments: 34, shares: 31, platform: 'TikTok', note: 'Aftermovie festival kampus' },
      { id: 'h-15', hour: '20:00', likes: 270, comments: 29, shares: 21, platform: 'Instagram', note: 'Countdown registrasi ulang' },
      { id: 'h-16', hour: '21:00', likes: 160, comments: 15, shares: 11, platform: 'X / Twitter', note: 'Reminder deadline tugas' },
    ],
  },
  {
    id: 'kreator-edukasi',
    label: 'Kreator Konten & Edukasi',
    description: 'Data performa konten tips produktivitas, desain, dan tutorial singkat untuk audiens anak muda.',
    sampleDraft: {
      title: '3 Cara Bikin Slide Presentasi Kuliah Lebih Rapi dalam 10 Menit',
      caption:
        'Simpan postingan ini buat bahan presentasi minggu depan. Pilih maksimal 2 jenis font dan pakai kontras warna yang jelas.',
      platform: 'TikTok',
      targetDate: getTodayIsoDate(0),
    },
    records: [
      { id: 'k-1', hour: '08:00', likes: 180, comments: 19, shares: 24, platform: 'Instagram', note: 'Morning routine mahasiswa' },
      { id: 'k-2', hour: '10:00', likes: 220, comments: 21, shares: 27, platform: 'Instagram', note: 'Template Notion gratis' },
      { id: 'k-3', hour: '12:00', likes: 390, comments: 44, shares: 58, platform: 'TikTok', note: 'Shortcut keyboard wajib tahu' },
      { id: 'k-4', hour: '14:00', likes: 210, comments: 18, shares: 20, platform: 'YouTube', note: 'Shorts review aplikasi catatan' },
      { id: 'k-5', hour: '16:00', likes: 280, comments: 31, shares: 39, platform: 'Instagram', note: 'Rekomendasi website belajar gratis' },
      { id: 'k-6', hour: '18:30', likes: 485, comments: 63, shares: 82, platform: 'TikTok', note: 'Tutorial edit video HP cepat' },
      { id: 'k-7', hour: '18:30', likes: 460, comments: 58, shares: 74, platform: 'Instagram', note: 'Carousel tips CV ATS friendly' },
      { id: 'k-8', hour: '20:00', likes: 520, comments: 71, shares: 95, platform: 'TikTok', note: 'Bedah portofolio magang' },
      { id: 'k-9', hour: '20:00', likes: 495, comments: 64, shares: 88, platform: 'Instagram', note: 'Rekomendasi buku self-growth' },
      { id: 'k-10', hour: '21:30', likes: 340, comments: 38, shares: 46, platform: 'X / Twitter', note: 'Thread resource belajar coding' },
    ],
  },
  {
    id: 'umkm-lokal',
    label: 'UMKM & Brand Lokal',
    description: 'Data engagement promosi produk, promo bundling, dan testimoni pelanggan harian.',
    sampleDraft: {
      title: 'Promo Paket Hemat Mahasiswa Akhir Bulan',
      caption:
        'Beli 2 menu favorit cukup bayar Rp35.000 khusus order hari ini pukul 12.00 sampai 17.00. Tunjukkan kartu mahasiswa di kasir.',
      platform: 'Instagram',
      targetDate: getTodayIsoDate(0),
    },
    records: [
      { id: 'u-1', hour: '08:30', likes: 115, comments: 12, shares: 9, platform: 'Instagram', note: 'Behind the scene buka toko' },
      { id: 'u-2', hour: '11:30', likes: 345, comments: 46, shares: 41, platform: 'Instagram', note: 'Menu makan siang hemat' },
      { id: 'u-3', hour: '11:30', likes: 325, comments: 41, shares: 38, platform: 'TikTok', note: 'ASMR racik minuman' },
      { id: 'u-4', hour: '14:00', likes: 165, comments: 17, shares: 13, platform: 'Instagram', note: 'Testimoni pelanggan' },
      { id: 'u-5', hour: '16:30', likes: 295, comments: 34, shares: 29, platform: 'Instagram', note: 'Flash sale sore' },
      { id: 'u-6', hour: '19:30', likes: 390, comments: 52, shares: 47, platform: 'TikTok', note: 'Review jujur varian baru' },
      { id: 'u-7', hour: '19:30', likes: 375, comments: 48, shares: 44, platform: 'Instagram', note: 'Giveaway voucher mingguan' },
      { id: 'u-8', hour: '21:00', likes: 210, comments: 23, shares: 18, platform: 'Instagram', note: 'Rekap pengiriman hari ini' },
    ],
  },
];

export const INITIAL_SCHEDULES: ScheduledPost[] = [
  {
    id: 'sched-1',
    title: 'Rekap Prestasi Mahasiswa Tingkat Nasional',
    caption:
      'Selamat kepada tim delegasi universitas atas capaian Juara 1 Kompetisi Inovasi Digital Nasional.',
    platform: 'Instagram',
    date: getTodayIsoDate(1),
    hour: '09:00',
    avgEngagement: 495,
    rankUsed: 1,
    conflictResolved: false,
    resolutionTrace: ['Peringkat #1 (09:00) dipilih — Tidak ada bentrok jadwal.'],
    status: 'Terjadwal',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sched-2',
    title: 'Sosialisasi Jadwal Pengisian Kuesioner Akademik',
    caption:
      'Pengisian kuesioner evaluasi pembelajaran dibuka hingga akhir pekan melalui portal akademik.',
    platform: 'X / Twitter',
    date: getTodayIsoDate(1),
    hour: '12:30',
    avgEngagement: 428,
    rankUsed: 2,
    conflictResolved: true,
    resolutionTrace: [
      'Peringkat #1 (09:00) bentrok dengan "Rekap Prestasi Mahasiswa Tingkat Nasional"',
      'Geser ke peringkat #2 (12:30) — Tersedia',
    ],
    status: 'Terjadwal',
    createdAt: new Date().toISOString(),
  },
];
