import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flame, ShieldCheck } from 'lucide-react';
import { ComponentUptimeMatrix } from './components/ComponentUptimeMatrix';
import { GlobalHealthBanner } from './components/GlobalHealthBanner';
import { IncidentTimeline } from './components/IncidentTimeline';
import { SimulatorDrawer } from './components/SimulatorDrawer';
import { SubscribeModal } from './components/SubscribeModal';
import { TelemetryGrid } from './components/TelemetryGrid';
import { TopControlsBar } from './components/TopControlsBar';
import {
  OUTAGE_PRESETS,
  buildStatusSnapshot,
  isLiveProbesEnabled,
  runLiveProbes,
  type OutagePresetId,
  type ProbeResult,
  type RefreshInterval,
  type TimeRange,
} from './services/statusService';

export function App() {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [refreshInterval, setRefreshInterval] = useState<RefreshInterval>(30);
  const [activePreset, setActivePreset] = useState<OutagePresetId>('operational');
  const [tickSeed, setTickSeed] = useState<number>(1);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [liveProbes, setLiveProbes] = useState<Record<string, ProbeResult>>({});
  const [isSubscribeOpen, setIsSubscribeOpen] = useState<boolean>(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);

  const performRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (isLiveProbesEnabled()) {
        const probeMap = await runLiveProbes();
        setLiveProbes(probeMap);
      }
      setTickSeed((prev) => prev + 1);
    } finally {
      window.setTimeout(() => setIsRefreshing(false), 280);
    }
  }, []);

  useEffect(() => {
    if (isLiveProbesEnabled()) {
      void performRefresh();
    }
  }, [performRefresh]);

  useEffect(() => {
    if (refreshInterval === 0) return;
    const id = window.setInterval(() => {
      void performRefresh();
    }, refreshInterval * 1000);
    return () => window.clearInterval(id);
  }, [refreshInterval, performRefresh]);

  const snapshot = useMemo(
    () =>
      buildStatusSnapshot({
        preset: activePreset,
        timeRange,
        tickSeed,
        liveProbes,
      }),
    [activePreset, timeRange, tickSeed, liveProbes]
  );

  const activePresetMeta = OUTAGE_PRESETS.find((p) => p.id === activePreset);

  return (
    <div className="min-h-screen bg-[#111217] text-[#CCCCDC] flex flex-col">
      <TopControlsBar
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        refreshInterval={refreshInterval}
        onRefreshIntervalChange={setRefreshInterval}
        onManualRefresh={() => void performRefresh()}
        isRefreshing={isRefreshing}
        lastUpdated={snapshot.lastUpdated}
        liveProbesEnabled={snapshot.liveProbesEnabled}
        onOpenSubscribe={() => setIsSubscribeOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Global Health Banner & 4 Stat Cards */}
        <GlobalHealthBanner snapshot={snapshot} />

        {/* Pinned Active Incidents (if any) are inside IncidentTimeline, or render active above matrix */}
        {snapshot.incidents.some((inc) => inc.active) && (
          <IncidentTimeline
            incidents={snapshot.incidents.filter((inc) => inc.active)}
          />
        )}

        {/* GitHub-Style Component Uptime Matrix */}
        <ComponentUptimeMatrix groups={snapshot.groups} />

        {/* PenPro Telemetry Grid + Dependency Map */}
        <TelemetryGrid snapshot={snapshot} timeRange={timeRange} />

        {/* Past Incidents & Maintenance Timeline */}
        <IncidentTimeline
          incidents={snapshot.incidents.filter((inc) => !inc.active)}
        />
      </main>

      {/* Footer with Subtle Simulate Incident Drawer Trigger */}
      <footer className="border-t border-[#2C3235] bg-[#14161B] mt-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#8E8E9E]">
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
            <ShieldCheck className="w-4 h-4 text-[#73BF69]" />
            <span>PenPro System Status · Architecture telemetry for</span>
            <code className="font-mono-tabular text-[11px] text-[#CCCCDC] px-1.5 py-0.5 rounded-[3px] bg-[#181B1F] border border-[#2C3235]">
              yeypendik26/penpro-app
            </code>
          </div>

          <div className="flex items-center gap-2.5">
            {activePreset !== 'operational' && activePresetMeta && (
              <span className="font-mono-tabular text-[11px] px-2 py-0.5 rounded-[3px] bg-[#FF9830]/12 border border-[#FF9830]/40 text-[#FF9830]">
                Simulating: {activePresetMeta.label}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsSimulatorOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#181B1F] hover:bg-[#22262C] border border-[#2C3235] text-[#CCCCDC] hover:text-[#F0F2F5] text-[12px] transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-[#FF9830]" />
              <span>Simulate Incident</span>
            </button>
          </div>
        </div>
      </footer>

      <SubscribeModal
        isOpen={isSubscribeOpen}
        onClose={() => setIsSubscribeOpen(false)}
      />

      <SimulatorDrawer
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        activePreset={activePreset}
        onSelectPreset={(preset) => setActivePreset(preset)}
      />
    </div>
  );
}

export default App;
