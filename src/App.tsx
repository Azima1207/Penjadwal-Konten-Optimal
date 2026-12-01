import React, { useEffect, useMemo, useState } from 'react';
import {
  AppView,
  DraftContent,
  EngagementRecord,
  FormulaMode,
  HourlyGroupStat,
  ScheduledPost,
} from './types/scheduling';
import { INITIAL_SCHEDULES, PRESET_DATASETS } from './data/presets';
import {
  getTopThreeHours,
  groupEngagementByHour,
} from './utils/schedulerAlgorithm';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { InputDataView } from './components/InputDataView';
import { DashboardView } from './components/DashboardView';
import { ScheduleView } from './components/ScheduleView';
import { FlowchartView } from './components/FlowchartView';

const STORAGE_KEYS = {
  records: 'postpulse_records_v1',
  draft: 'postpulse_draft_v1',
  schedules: 'postpulse_schedules_v1',
  formula: 'postpulse_formula_v1',
  groupFullHour: 'postpulse_group_full_hour_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const defaultPreset = PRESET_DATASETS[0];

  const [activeView, setActiveView] = useState<AppView>('home');
  const [records, setRecords] = useState<EngagementRecord[]>(() =>
    readStorage(STORAGE_KEYS.records, defaultPreset.records)
  );
  const [draftContent, setDraftContent] = useState<DraftContent>(() =>
    readStorage(STORAGE_KEYS.draft, defaultPreset.sampleDraft)
  );
  const [schedules, setSchedules] = useState<ScheduledPost[]>(() =>
    readStorage(STORAGE_KEYS.schedules, INITIAL_SCHEDULES)
  );
  const [formulaMode, setFormulaMode] = useState<FormulaMode>(() =>
    readStorage(STORAGE_KEYS.formula, 'simple')
  );
  const [groupByFullHour, setGroupByFullHour] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.groupFullHour, false)
  );

  const [selectedRankIndex, setSelectedRankIndex] = useState<number>(0);
  const [resolutionTrace, setResolutionTrace] = useState<string[]>([]);
  const [lastSavedSchedule, setLastSavedSchedule] =
    useState<ScheduledPost | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.draft,
        JSON.stringify(draftContent)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [draftContent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.schedules,
        JSON.stringify(schedules)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [schedules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.formula,
        JSON.stringify(formulaMode)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [formulaMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.groupFullHour,
        JSON.stringify(groupByFullHour)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [groupByFullHour]);

  const rankedStats = useMemo(
    () => groupEngagementByHour(records, formulaMode, groupByFullHour),
    [records, formulaMode, groupByFullHour]
  );

  const topThree = useMemo(() => getTopThreeHours(rankedStats), [rankedStats]);

  const handleNavigate = (view: AppView) => {
    if (view !== 'schedule') {
      setLastSavedSchedule(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddRecord = (record: Omit<EngagementRecord, 'id'>) => {
    const newRecord: EngagementRecord = {
      ...record,
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setRecords((prev) => [newRecord, ...prev]);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadPreset = (presetId: string) => {
    const found = PRESET_DATASETS.find((p) => p.id === presetId);
    if (!found) return;
    setRecords(found.records);
    setDraftContent(found.sampleDraft);
    setSelectedRankIndex(0);
    setResolutionTrace([]);
  };

  const handleClearRecords = () => {
    setRecords([]);
    setSelectedRankIndex(0);
    setResolutionTrace([]);
  };

  const handleProcessData = () => {
    setSelectedRankIndex(0);
    setResolutionTrace([]);
    handleNavigate('dashboard');
  };

  const handleSelectRankIndex = (index: number) => {
    setSelectedRankIndex(index);
    setResolutionTrace([]);
  };

  const handleShiftToNextBest = (
    nextIndex: number,
    traceMessages: string[]
  ) => {
    setSelectedRankIndex(nextIndex);
    setResolutionTrace((prev) => [...prev, ...traceMessages]);
  };

  const handleSaveSchedule = (
    chosenStat: HourlyGroupStat,
    conflictResolved: boolean,
    trace: string[]
  ) => {
    const newSchedule: ScheduledPost = {
      id: `sched-${Date.now()}`,
      title: draftContent.title.trim() || 'Konten Publikasi Terjadwal',
      caption: draftContent.caption.trim(),
      platform: draftContent.platform,
      date: draftContent.targetDate,
      hour: chosenStat.hour,
      avgEngagement: chosenStat.avgEngagement,
      rankUsed: chosenStat.rank,
      conflictResolved,
      resolutionTrace: trace,
      status: 'Terjadwal',
      createdAt: new Date().toISOString(),
    };

    setSchedules((prev) => [newSchedule, ...prev]);
    setLastSavedSchedule(newSchedule);
    setResolutionTrace([]);
    setActiveView('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleScheduleStatus = (id: string) => {
    setSchedules((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Terjadwal' ? 'Sudah Diposting' : 'Terjadwal',
            }
          : item
      )
    );
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((item) => item.id !== id));
    if (lastSavedSchedule?.id === id) {
      setLastSavedSchedule(null);
    }
  };

  const handleTestConflictWithDate = (date: string) => {
    setDraftContent((prev) => ({
      ...prev,
      targetDate: date,
      title: 'Konten Publikasi Susulan',
    }));
    setSelectedRankIndex(0);
    setResolutionTrace([]);
    setLastSavedSchedule(null);
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1B34]">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            totalRecords={records.length}
            totalSchedules={schedules.length}
            topHourLabel={topThree[0]?.hour ?? '09:00'}
          />
        )}

        {activeView === 'input' && (
          <InputDataView
            records={records}
            draftContent={draftContent}
            formulaMode={formulaMode}
            groupByFullHour={groupByFullHour}
            onAddRecord={handleAddRecord}
            onDeleteRecord={handleDeleteRecord}
            onLoadPreset={handleLoadPreset}
            onClearRecords={handleClearRecords}
            onUpdateDraft={setDraftContent}
            onChangeFormula={setFormulaMode}
            onChangeGroupByFullHour={setGroupByFullHour}
            onProcessData={handleProcessData}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            rankedStats={rankedStats}
            draftContent={draftContent}
            existingSchedules={schedules}
            selectedRankIndex={selectedRankIndex}
            resolutionTrace={resolutionTrace}
            onSelectRankIndex={handleSelectRankIndex}
            onShiftToNextBest={handleShiftToNextBest}
            onUpdateDraftDate={(date) => {
              setDraftContent((prev) => ({ ...prev, targetDate: date }));
              setResolutionTrace([]);
            }}
            onSaveSchedule={handleSaveSchedule}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'schedule' && (
          <ScheduleView
            schedules={schedules}
            lastSavedSchedule={lastSavedSchedule}
            onDismissConfirmation={() => setLastSavedSchedule(null)}
            onToggleStatus={handleToggleScheduleStatus}
            onDeleteSchedule={handleDeleteSchedule}
            onTestConflictWithDate={handleTestConflictWithDate}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'flowchart' && (
          <FlowchartView
            totalRecords={records.length}
            rankedStats={rankedStats}
            draftContent={draftContent}
            selectedRankIndex={selectedRankIndex}
            existingSchedules={schedules}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-display font-bold text-[#0B1B34]">
              PostPulse
            </span>
            <span aria-hidden="true">·</span>
            <span>Penjadwalan Konten Optimal Media Sosial</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>Kelompok: Yoseva Chelsy · Rafa Zidan · Zidane Herlino</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
