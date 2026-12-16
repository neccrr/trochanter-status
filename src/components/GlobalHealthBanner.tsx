import { AlertOctagon, AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { STATUS_META, type StatusSnapshot } from '../services/statusService';

interface GlobalHealthBannerProps {
  snapshot: StatusSnapshot;
}

export function GlobalHealthBanner({ snapshot }: GlobalHealthBannerProps) {
  const {
    overallStatus,
    overallTitle,
    overallSubtitle,
    operationalCount,
    totalCount,
    stats,
    lastUpdated,
  } = snapshot;

  const meta = STATUS_META[overallStatus];

  const BannerIcon =
    overallStatus === 'operational'
      ? CheckCircle2
      : overallStatus === 'maintenance'
        ? Wrench
        : overallStatus === 'major_outage'
          ? AlertOctagon
          : AlertTriangle;

  const supabaseColor =
    stats.supabaseP95Ms == null ? '#8E8E9E' : stats.supabaseP95Ms > 200 ? '#FADE2A' : '#73BF69';
  const ai = stats.aiChatLatencyMs;
  const aiColor = ai == null ? '#8E8E9E' : ai > 20000 ? '#F2495C' : ai > 10000 ? '#FADE2A' : '#5794F2';
  const syncColor = stats.lastMateriSyncSuccess ? '#73BF69' : '#FF9830';

  return (
    <div className="space-y-3">
      {/* Full-width Global Health Banner */}
      <div
        className="bg-[#181B1F] border rounded-[4px] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          borderColor: meta.color + '66',
          boxShadow: `inset 3px 0 0 ${meta.color}`,
        }}
      >
        <div className="flex items-start sm:items-center gap-3">
          <BannerIcon
            className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0"
            style={{ color: meta.color }}
          />
          <div>
            <h1 className="text-[15px] sm:text-[16px] font-semibold text-[#F0F2F5] leading-snug">
              {overallTitle}
            </h1>
            <p className="text-[12px] text-[#8E8E9E] mt-0.5">{overallSubtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 pl-8 sm:pl-0">
          <div className="font-mono-tabular text-[12px] px-2.5 py-1 rounded-[4px] bg-[#111217] border border-[#2C3235] text-[#CCCCDC]">
            <span style={{ color: meta.color }} className="font-semibold">
              {operationalCount}
            </span>
            <span className="text-[#8E8E9E]">/{totalCount} operational</span>
          </div>
          <span className="lg:hidden font-mono-tabular text-[11px] text-[#8E8E9E]">
            {lastUpdated}
          </span>
        </div>
      </div>

      {/* 4 Grafana Big-Number Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* Card 1: 90-Day Global SLA */}
        <StatCard
          label="90-Day Uptime (all services)"
          value={stats.globalSla90d == null ? '—' : `${stats.globalSla90d.toFixed(2)}%`}
          subtext={stats.globalSla90d == null ? 'No probe history stored yet' : 'Share of stored checks that passed'}
          accentColor="#73BF69"
          sparkData={stats.slaSparkline}
          gradientId="sparkSla"
        />

        {/* Card 2: Supabase RPC p95 Latency */}
        <StatCard
          label="Supabase RPC p95 Latency"
          value={stats.supabaseP95Ms == null ? '—' : `${stats.supabaseP95Ms} ms`}
          subtext="Round trip of the status_checks RPC"
          accentColor={supabaseColor}
          sparkData={stats.supabaseSparkline}
          gradientId="sparkSupa"
        />

        {/* Card 3: AI Edge Function Latency */}
        <StatCard
          label="AI Edge Function (ai-chat)"
          value={ai == null ? '—' : `${(ai / 1000).toFixed(1)} s`}
          subtext={`p95 answer time, last 24 h · ${stats.aiCalls24h} calls`}
          accentColor={aiColor}
          sparkData={stats.aiChatSparkline}
          gradientId="sparkAi"
        />

        {/* Card 4: Last materi-sync Status */}
        <div className="bg-[#181B1F] border border-[#2C3235] rounded-[4px] p-3.5 flex flex-col justify-between min-h-[112px] relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[#8E8E9E]">
              Materi sync (Google Drive)
            </span>
            <span
              className="font-mono-tabular text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] border"
              style={{
                color: syncColor,
                borderColor: `${syncColor}66`,
                backgroundColor: `${syncColor}1A`,
              }}
            >
              {stats.lastMateriSyncLabel}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-[22px] font-semibold text-[#F0F2F5] tracking-tight">
              {stats.lastMateriSyncTime}
            </span>
          </div>
          <div className="mt-1 flex items-end justify-between gap-2">
            <span className="text-[11px] text-[#8E8E9E] truncate">
              Avg run time per bucket
            </span>
            <div className="w-24 h-8 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.syncDurationSparkline}>
                  <defs>
                    <linearGradient id="sparkSync" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={syncColor} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={syncColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={syncColor}
                    strokeWidth={1.75}
                    fill="url(#sparkSync)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  subtext: string;
  accentColor: string;
  sparkData: { v: number }[];
  gradientId: string;
}

function StatCard({
  label,
  value,
  subtext,
  accentColor,
  sparkData,
  gradientId,
}: StatCardProps) {
  return (
    <div className="bg-[#181B1F] border border-[#2C3235] rounded-[4px] p-3.5 flex flex-col justify-between min-h-[112px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[#8E8E9E]">{label}</span>
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: accentColor }}
        />
      </div>
      <div className="mt-1.5">
        <span
          className="font-mono-tabular text-[24px] font-semibold tracking-tight"
          style={{ color: accentColor === '#73BF69' ? '#F0F2F5' : accentColor }}
        >
          {value}
        </span>
      </div>
      <div className="mt-1 flex items-end justify-between gap-2">
        <span className="text-[11px] text-[#8E8E9E] truncate">{subtext}</span>
        <div className="w-24 h-8 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={accentColor}
                strokeWidth={1.75}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
