import {
  EngagementRecord,
  FormulaMode,
  HourlyGroupStat,
  ScheduledPost,
} from '../types/scheduling';

export function normalizeHourFormat(raw: string, groupByFullHour = false): string {
  const cleaned = raw.trim();
  const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '09:00';
  const hh = Math.min(23, Math.max(0, parseInt(match[1], 10)));
  const mm = groupByFullHour ? 0 : Math.min(59, Math.max(0, parseInt(match[2], 10)));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function calculateEngagementScore(
  likes: number,
  comments: number,
  shares: number,
  mode: FormulaMode
): number {
  const safeLikes = Math.max(0, Number(likes) || 0);
  const safeComments = Math.max(0, Number(comments) || 0);
  const safeShares = Math.max(0, Number(shares) || 0);

  if (mode === 'weighted') {
    return safeLikes + safeComments * 2 + safeShares * 3;
  }
  return safeLikes + safeComments + safeShares;
}

/**
 * Flowchart Step 3 & 4:
 * - Kelompokkan data berdasarkan jam posting
 * - Hitung rata-rata engagement tiap jam
 * - Urutkan dari rata-rata tertinggi ke terendah
 */
export function groupEngagementByHour(
  records: EngagementRecord[],
  mode: FormulaMode,
  groupByFullHour = false
): HourlyGroupStat[] {
  const groups = new Map<
    string,
    {
      count: number;
      likesSum: number;
      commentsSum: number;
      sharesSum: number;
      engagementSum: number;
    }
  >();

  for (const rec of records) {
    const bucketHour = normalizeHourFormat(rec.hour, groupByFullHour);
    const score = calculateEngagementScore(rec.likes, rec.comments, rec.shares, mode);
    const current = groups.get(bucketHour) ?? {
      count: 0,
      likesSum: 0,
      commentsSum: 0,
      sharesSum: 0,
      engagementSum: 0,
    };

    current.count += 1;
    current.likesSum += rec.likes;
    current.commentsSum += rec.comments;
    current.sharesSum += rec.shares;
    current.engagementSum += score;
    groups.set(bucketHour, current);
  }

  const ranked = Array.from(groups.entries())
    .map(([hour, agg]) => ({
      hour,
      count: agg.count,
      avgLikes: Number((agg.likesSum / agg.count).toFixed(1)),
      avgComments: Number((agg.commentsSum / agg.count).toFixed(1)),
      avgShares: Number((agg.sharesSum / agg.count).toFixed(1)),
      avgEngagement: Number((agg.engagementSum / agg.count).toFixed(1)),
      totalEngagement: agg.engagementSum,
      rank: 0,
    }))
    .sort((a, b) => {
      if (b.avgEngagement !== a.avgEngagement) {
        return b.avgEngagement - a.avgEngagement;
      }
      return a.hour.localeCompare(b.hour);
    });

  return ranked.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Sort hourly stats chronologically for the hourly bar chart (00:00 -> 23:59)
 */
export function sortHourlyChronologically(stats: HourlyGroupStat[]): HourlyGroupStat[] {
  return [...stats].sort((a, b) => a.hour.localeCompare(b.hour));
}

/**
 * Flowchart Step 5:
 * Pilih 3 jam dengan engagement tertinggi
 */
export function getTopThreeHours(rankedStats: HourlyGroupStat[]): HourlyGroupStat[] {
  return rankedStats.slice(0, 3);
}

/**
 * Flowchart Step 7 (Decision Diamond):
 * Jam terpilih bentrok dengan jadwal lain?
 */
export function findConflictingSchedule(
  date: string,
  hour: string,
  existingSchedules: ScheduledPost[]
): ScheduledPost | undefined {
  return existingSchedules.find(
    (item) => item.date === date && item.hour === hour
  );
}

/**
 * Flowchart Step 7 Loop:
 * Geser ke jam terbaik berikutnya jika bentrok
 */
export function findNextNonConflictingIndex(
  rankedStats: HourlyGroupStat[],
  date: string,
  currentIndex: number,
  existingSchedules: ScheduledPost[]
): {
  nextIndex: number;
  steps: string[];
  exhausted: boolean;
} {
  if (rankedStats.length === 0) {
    return { nextIndex: 0, steps: [], exhausted: true };
  }

  const steps: string[] = [];
  for (let offset = 1; offset <= rankedStats.length; offset++) {
    const candidateIdx = (currentIndex + offset) % rankedStats.length;
    const candidate = rankedStats[candidateIdx];
    const conflict = findConflictingSchedule(date, candidate.hour, existingSchedules);

    if (!conflict) {
      steps.push(`Geser ke peringkat #${candidate.rank} (${candidate.hour}) — Tersedia`);
      return {
        nextIndex: candidateIdx,
        steps,
        exhausted: false,
      };
    } else {
      steps.push(
        `Peringkat #${candidate.rank} (${candidate.hour}) bentrok dengan "${conflict.title}"`
      );
    }
  }

  return {
    nextIndex: (currentIndex + 1) % rankedStats.length,
    steps: ['Semua slot jam yang tersedia pada tanggal ini sudah terisi jadwal lain.'],
    exhausted: true,
  };
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const dateObj = new Date(year, month, day);
  if (Number.isNaN(dateObj.getTime())) return dateStr;

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}
