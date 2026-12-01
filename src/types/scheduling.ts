export type PlatformType = 'Instagram' | 'TikTok' | 'X / Twitter' | 'LinkedIn' | 'YouTube';

export type FormulaMode = 'simple' | 'weighted';

export type AppView = 'home' | 'input' | 'dashboard' | 'schedule' | 'flowchart';

export interface EngagementRecord {
  id: string;
  hour: string; // normalized HH:MM
  likes: number;
  comments: number;
  shares: number;
  platform: PlatformType;
  note?: string;
}

export interface HourlyGroupStat {
  hour: string;
  count: number;
  avgLikes: number;
  avgComments: number;
  avgShares: number;
  avgEngagement: number;
  totalEngagement: number;
  rank: number;
}

export interface DraftContent {
  title: string;
  caption: string;
  platform: PlatformType;
  targetDate: string; // YYYY-MM-DD
}

export interface ScheduledPost {
  id: string;
  title: string;
  caption: string;
  platform: PlatformType;
  date: string; // YYYY-MM-DD
  hour: string; // HH:MM
  avgEngagement: number;
  rankUsed: number;
  conflictResolved: boolean;
  resolutionTrace: string[];
  status: 'Terjadwal' | 'Sudah Diposting';
  createdAt: string;
}

export interface PresetDataset {
  id: string;
  label: string;
  description: string;
  records: EngagementRecord[];
  sampleDraft: DraftContent;
}
