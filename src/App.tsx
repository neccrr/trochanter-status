import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ComponentUptimeMatrix } from './components/ComponentUptimeMatrix';
import { GlobalHealthBanner } from './components/GlobalHealthBanner';
import { IncidentTimeline } from './components/IncidentTimeline';
import { TelemetryGrid } from './components/TelemetryGrid';
import { TopControlsBar } from './components/TopControlsBar';
import {
  buildStatusSnapshot,
  fetchStatus,
  type ApiStatus,
  type RefreshInterval,
  type TimeRange,
} from './services/statusService';

export function App() {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [refreshInterval, setRefreshInterval] = useState<RefreshInterval>(30);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [api, setApi] = useState<ApiStatus | null>(null);
  const [error, setError] = useState<string | undefined>();

  const performRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      setApi(await fetchStatus(timeRange));
      setError(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      window.setTimeout(() => setIsRefreshing(false), 280);
    }
  }, [timeRange]);

  useEffect(() => {
    void performRefresh();
  }, [performRefresh]);

  useEffect(() => {
    if (refreshInterval === 0) return;
    const id = window.setInterval(() => {
      void performRefresh();
    }, refreshInterval * 1000);
    return () => window.clearInterval(id);
  }, [refreshInterval, performRefresh]);

  const snapshot = useMemo(() => buildStatusSnapshot(api, timeRange, error), [api, timeRange, error]);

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
        recording={snapshot.recording}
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
          showEmpty
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2C3235] bg-[#14161B] mt-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#8E8E9E]">
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
            <ShieldCheck className="w-4 h-4 text-[#73BF69]" />
            <span>PenPro System Status · Live checks and stored history for</span>
            <code className="font-mono-tabular text-[11px] text-[#CCCCDC] px-1.5 py-0.5 rounded-[3px] bg-[#181B1F] border border-[#2C3235]">
              yeypendik26/penpro-app
            </code>
          </div>

          <span className="font-mono-tabular text-[11px]">
            {snapshot.coverageSince
              ? `History since ${new Date(snapshot.coverageSince).toLocaleDateString('en-GB', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' })}`
              : 'No history stored yet'}
          </span>
        </div>
      </footer>

    </div>
  );
}

export default App;
