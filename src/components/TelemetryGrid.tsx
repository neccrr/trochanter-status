import { useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StatusSnapshot, TimeRange } from '../services/statusService';
import { DependencyMap } from './DependencyMap';
import { PanelChrome } from './PanelChrome';

interface TelemetryGridProps {
  snapshot: StatusSnapshot;
  timeRange: TimeRange;
}

type LatencySeriesKey =
  | 'supabaseP50'
  | 'supabaseP95'
  | 'supabaseP99'
  | 'webP95'
  | 'aiChatP95';

const LATENCY_SERIES: {
  key: LatencySeriesKey;
  label: string;
  color: string;
  dashed?: boolean;
}[] = [
  { key: 'supabaseP50', label: 'Supabase p50', color: '#73BF69' },
  { key: 'supabaseP95', label: 'Supabase p95', color: '#5794F2' },
  { key: 'supabaseP99', label: 'Supabase p99', color: '#FADE2A', dashed: true },
  { key: 'webP95', label: 'Web app p95', color: '#B877D9' },
  { key: 'aiChatP95', label: 'AI answer p95 (right axis, s)', color: '#FF9830' },
];

export function TelemetryGrid({ snapshot, timeRange }: TelemetryGridProps) {
  const [visibleSeries, setVisibleSeries] = useState<Record<LatencySeriesKey, boolean>>({
    supabaseP50: true,
    supabaseP95: true,
    supabaseP99: true,
    webP95: true,
    aiChatP95: true,
  });

  const toggleSeries = (key: LatencySeriesKey) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
      {/* Panel 1: Core Backend Latency (p50 / p95 / p99) */}
      <PanelChrome
        title="Core Backend Latency (p50 / p95 / p99)"
        badge={timeRange}
        className="xl:col-span-6"
        rightSlot={
          <span className="text-[11px] text-[#8E8E9E] hidden sm:inline">
            Stored probes · ai_usage
          </span>
        }
      >
        <div className="flex items-center gap-1.5 flex-wrap mb-2.5">
          {LATENCY_SERIES.map((s) => {
            const enabled = visibleSeries[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                className={`inline-flex items-center gap-1 text-[10px] font-mono-tabular px-1.5 py-0.5 rounded-[3px] border transition-opacity cursor-pointer ${
                  enabled
                    ? 'bg-[#111217] border-[#2C3235] text-[#CCCCDC]'
                    : 'bg-[#111217]/40 border-[#2C3235]/50 text-[#6E7180] opacity-55'
                }`}
              >
                <span
                  className="w-2 h-0.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.label}
              </button>
            );
          })}
        </div>
        <div className="h-[236px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={snapshot.latencySeries}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid stroke="#2C3235" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                yAxisId="ms"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                unit="ms"
              />
              <YAxis
                yAxisId="ai"
                orientation="right"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                tickFormatter={(v: number) => `${Math.round(v / 1000)}s`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#181B1F',
                  borderColor: '#383F45',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'JetBrains Mono, monospace',
                  color: '#CCCCDC',
                }}
                labelStyle={{ color: '#F0F2F5', fontWeight: 600, marginBottom: 4 }}
                formatter={(value: number, name: string) => [value == null ? 'no data' : `${value} ms`, name]}
              />
              {LATENCY_SERIES.map((s) =>
                visibleSeries[s.key] ? (
                  <Line
                    key={s.key}
                    type="monotone"
                    yAxisId={s.key === 'aiChatP95' ? 'ai' : 'ms'}
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    connectNulls={false}
                    strokeWidth={1.75}
                    strokeDasharray={s.dashed ? '4 3' : undefined}
                    dot={false}
                    activeDot={{ r: 3.5, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                ) : null
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </PanelChrome>

      {/* Panel 2: Edge Function & Sync Health */}
      <PanelChrome
        title="Edge Function & Sync Health"
        badge={timeRange}
        className="xl:col-span-6"
        rightSlot={
          <span className="text-[11px] text-[#8E8E9E] hidden sm:inline">
            ai_usage · material_sync_runs
          </span>
        }
      >
        <div className="flex items-center gap-3 flex-wrap mb-2.5 text-[10px] font-mono-tabular text-[#8E8E9E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-[1px] bg-[#5794F2]/75" /> AI calls
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#F2495C]" /> error rate (%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#73BF69]" /> materi-sync duration (s)
          </span>
        </div>
        <div className="h-[236px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={snapshot.edgeSyncSeries}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid stroke="#2C3235" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                yAxisId="left"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6E7180"
                tick={{ fill: '#8E8E9E', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#181B1F',
                  borderColor: '#383F45',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'JetBrains Mono, monospace',
                  color: '#CCCCDC',
                }}
                labelStyle={{ color: '#F0F2F5', fontWeight: 600, marginBottom: 4 }}
              />
              <Bar
                yAxisId="left"
                dataKey="aiInvocations"
                name="AI calls"
                fill="#5794F2"
                fillOpacity={0.55}
                radius={[2, 2, 0, 0]}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="aiErrorRate"
                name="AI error %"
                stroke="#F2495C"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="materiSyncDurationSec"
                name="materi-sync duration (s)"
                stroke="#73BF69"
                strokeWidth={1.75}
                connectNulls
                dot={{ r: 2.5, fill: '#73BF69', strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </PanelChrome>

      {/* Panel 3: Interactive Dependency Map */}
      <div className="xl:col-span-12">
        <DependencyMap groups={snapshot.groups} />
      </div>
    </div>
  );
}
