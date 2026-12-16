import { Activity, Bell, Clock, RefreshCw } from 'lucide-react';
import type { RefreshInterval, TimeRange } from '../services/statusService';

interface TopControlsBarProps {
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  refreshInterval: RefreshInterval;
  onRefreshIntervalChange: (interval: RefreshInterval) => void;
  onManualRefresh: () => void;
  isRefreshing: boolean;
  lastUpdated: string;
  liveProbesEnabled: boolean;
  onOpenSubscribe: () => void;
}

const TIME_RANGES: TimeRange[] = ['1h', '6h', '24h', '7d', '90d'];

const REFRESH_OPTIONS: { value: RefreshInterval; label: string }[] = [
  { value: 0, label: 'Off' },
  { value: 10, label: '10s' },
  { value: 30, label: '30s' },
  { value: 60, label: '1m' },
];

export function TopControlsBar({
  timeRange,
  onTimeRangeChange,
  refreshInterval,
  onRefreshIntervalChange,
  onManualRefresh,
  isRefreshing,
  lastUpdated,
  liveProbesEnabled,
  onOpenSubscribe,
}: TopControlsBarProps) {
  return (
    <header className="bg-[#111217] border-b border-[#2C3235]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Branding */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-[4px] bg-[#181B1F] border border-[#2C3235] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-[#73BF69]" />
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-[15px] font-semibold text-[#F0F2F5] tracking-tight">
              PenPro Status
            </span>
            <span className="font-mono-tabular text-[11px] font-medium px-2 py-0.5 rounded-[4px] bg-[#73BF69]/12 border border-[#73BF69]/40 text-[#73BF69]">
              Production
            </span>
            <span
              className="hidden md:inline-flex items-center gap-1.5 font-mono-tabular text-[11px] px-2 py-0.5 rounded-[4px] bg-[#181B1F] border border-[#2C3235] text-[#8E8E9E]"
              title={
                liveProbesEnabled
                  ? 'Live HTTP/RPC probes enabled via VITE_ENABLE_LIVE_PROBES'
                  : 'Baseline simulated telemetry mode (set VITE_ENABLE_LIVE_PROBES=true for live endpoints)'
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  liveProbesEnabled ? 'bg-[#5794F2]' : 'bg-[#73BF69]'
                }`}
              />
              {liveProbesEnabled ? 'Live Probes' : 'penpro-app'}
            </span>
          </div>
        </div>

        {/* Grafana Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Range Picker */}
          <div
            className="inline-flex items-center bg-[#181B1F] border border-[#2C3235] rounded-[4px] p-0.5"
            role="group"
            aria-label="Time range selector"
          >
            <span className="px-2 text-[#8E8E9E] hidden sm:inline-flex items-center">
              <Clock className="w-3.5 h-3.5" />
            </span>
            {TIME_RANGES.map((range) => {
              const active = range === timeRange;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() => onTimeRangeChange(range)}
                  className={`font-mono-tabular text-[12px] px-2 py-1 rounded-[3px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2C3235] text-[#F0F2F5] font-semibold'
                      : 'text-[#8E8E9E] hover:text-[#CCCCDC]'
                  }`}
                >
                  {range}
                </button>
              );
            })}
          </div>

          {/* Manual Refresh + Auto Refresh Select */}
          <div className="inline-flex items-center bg-[#181B1F] border border-[#2C3235] rounded-[4px]">
            <button
              type="button"
              onClick={onManualRefresh}
              className="px-2.5 py-1.5 text-[#CCCCDC] hover:text-[#F0F2F5] hover:bg-[#22262C] transition-colors border-r border-[#2C3235] cursor-pointer"
              title="Refresh telemetry now"
              aria-label="Refresh telemetry now"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#5794F2]' : ''}`} />
            </button>
            <select
              aria-label="Auto-refresh interval"
              value={refreshInterval}
              onChange={(e) => onRefreshIntervalChange(Number(e.target.value) as RefreshInterval)}
              className="bg-transparent font-mono-tabular text-[12px] text-[#CCCCDC] px-2 py-1.5 focus:outline-none cursor-pointer"
            >
              {REFRESH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#181B1F] text-[#CCCCDC]">
                  {opt.value === 0 ? 'Auto: Off' : `Auto: ${opt.label}`}
                </option>
              ))}
            </select>
          </div>

          {/* Last Updated Timestamp */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-[#181B1F] border border-[#2C3235] rounded-[4px]">
            <span className="text-[11px] text-[#8E8E9E]">Last updated</span>
            <span className="font-mono-tabular text-[12px] text-[#F0F2F5]">{lastUpdated}</span>
          </div>

          {/* Subscribe CTA */}
          <button
            type="button"
            onClick={onOpenSubscribe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#5794F2]/15 hover:bg-[#5794F2]/25 border border-[#5794F2]/50 text-[#F0F2F5] text-[12px] font-medium transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-[#5794F2]" />
            <span>Subscribe to Updates</span>
          </button>
        </div>
      </div>
    </header>
  );
}
