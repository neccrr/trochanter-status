export type ServiceStatus =
  | 'operational'
  | 'degraded'
  | 'partial_outage'
  | 'major_outage'
  | 'maintenance';

export type TimeRange = '1h' | '6h' | '24h' | '7d' | '90d';
export type RefreshInterval = 0 | 10 | 30 | 60;

export type IncidentPhase = 'Investigating' | 'Identified' | 'Monitoring' | 'Resolved';

export interface StatusMeta {
  label: string;
  shortLabel: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  severityOrder: number;
}

export const STATUS_META: Record<ServiceStatus, StatusMeta> = {
  operational: {
    label: 'Operational',
    shortLabel: 'OK',
    color: '#73BF69',
    bgClass: 'bg-[#73BF69]/12',
    borderClass: 'border-[#73BF69]/40',
    textClass: 'text-[#73BF69]',
    severityOrder: 0,
  },
  maintenance: {
    label: 'Maintenance',
    shortLabel: 'MAINT',
    color: '#5794F2',
    bgClass: 'bg-[#5794F2]/12',
    borderClass: 'border-[#5794F2]/40',
    textClass: 'text-[#5794F2]',
    severityOrder: 1,
  },
  degraded: {
    label: 'Degraded Performance',
    shortLabel: 'DEGRADED',
    color: '#FADE2A',
    bgClass: 'bg-[#FADE2A]/12',
    borderClass: 'border-[#FADE2A]/40',
    textClass: 'text-[#FADE2A]',
    severityOrder: 2,
  },
  partial_outage: {
    label: 'Partial Outage',
    shortLabel: 'PARTIAL',
    color: '#FF9830',
    bgClass: 'bg-[#FF9830]/12',
    borderClass: 'border-[#FF9830]/40',
    textClass: 'text-[#FF9830]',
    severityOrder: 3,
  },
  major_outage: {
    label: 'Major Outage',
    shortLabel: 'OUTAGE',
    color: '#F2495C',
    bgClass: 'bg-[#F2495C]/12',
    borderClass: 'border-[#F2495C]/40',
    textClass: 'text-[#F2495C]',
    severityOrder: 4,
  },
};

export interface DailyUptimeEntry {
  date: string; // YYYY-MM-DD, Asia/Jakarta
  hasData: boolean; // false: no probe sample was stored that day
  uptimePct: number | null;
  downtimeMinutes: number | null;
  samples: number;
  status: ServiceStatus;
  incidentTitle?: string;
}

export interface ServiceComponent {
  id: string;
  groupId: string;
  name: string;
  codeRef: string;
  description: string;
  repoFiles: string[];
  status: ServiceStatus;
  latencyMs: number | null;
  httpCode: string;
  sla90d: number | null;
  statusNote?: string;
  history90d: DailyUptimeEntry[];
}

export interface ServiceGroup {
  id: string;
  name: string;
  description: string;
  components: ServiceComponent[];
}

export interface IncidentUpdate {
  timestamp: string;
  phase: IncidentPhase;
  message: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: ServiceStatus;
  active: boolean;
  startedAt: string;
  resolvedAt?: string;
  durationText: string;
  affectedComponentIds: string[];
  affectedLabels: string[];
  updates: IncidentUpdate[];
  daysAgo?: number;
}

export interface LatencySeriesPoint {
  time: string;
  supabaseP50: number | null;
  supabaseP95: number | null;
  supabaseP99: number | null;
  webP95: number | null;
  aiChatP95: number | null;
}

export interface EdgeSyncSeriesPoint {
  time: string;
  aiInvocations: number;
  aiErrorRate: number | null;
  materiSyncDurationSec: number | null;
}

export interface GlobalStatSummary {
  globalSla90d: number | null;
  supabaseP95Ms: number | null;
  aiChatLatencyMs: number | null;
  aiCalls24h: number;
  lastMateriSyncTime: string;
  lastMateriSyncSuccess: boolean;
  lastMateriSyncLabel: string;
  slaSparkline: { v: number }[];
  supabaseSparkline: { v: number }[];
  aiChatSparkline: { v: number }[];
  syncDurationSparkline: { v: number }[];
}



export interface StatusSnapshot {
  groups: ServiceGroup[];
  incidents: Incident[];
  latencySeries: LatencySeriesPoint[];
  edgeSyncSeries: EdgeSyncSeriesPoint[];
  stats: GlobalStatSummary;
  overallStatus: ServiceStatus;
  overallTitle: string;
  overallSubtitle: string;
  operationalCount: number;
  totalCount: number;
  recording: boolean;
  coverageSince: string | null;
  lastUpdated: string;
  error?: string;
}

interface ComponentSeed {
  id: string;
  groupId: string;
  name: string;
  codeRef: string;
  description: string;
  repoFiles: string[];
}

const GROUP_DEFINITIONS: { id: string; name: string; description: string }[] = [
  {
    id: 'core-platform',
    name: 'Core Platform & Auth',
    description: 'App bootstrap, routing, AuthContext, i18n, Supabase RPCs, and Blackwall session guard',
  },
  {
    id: 'edge-external',
    name: 'Edge Functions & External Integrations',
    description: 'Supabase Deno Edge Functions and external Google Drive upstream storage',
  },
  {
    id: 'student-study',
    name: 'Student Study & Content',
    description: 'Materials catalog, Course Scroll reader, and academic schedule / ICS export',
  },
  {
    id: 'practice-labs',
    name: 'Practice & Virtual Labs',
    description: 'Question attempt engine, Virtual Lab, Anatomy Atlas, Skills Lab, and Histology',
  },
  {
    id: 'admin-ops',
    name: 'Admin & Pendik Operations',
    description: 'Pendik admin console, user management RPCs, and Google Docs import pipeline',
  },
];

const COMPONENT_SEEDS: ComponentSeed[] = [
  // 1. Core Platform & Auth
  {
    id: 'web-app-shell',
    groupId: 'core-platform',
    name: 'Web App Shell & Routing',
    codeRef: 'main.tsx / App.tsx, i18n, Event Themes',
    description: 'Client bootstrap, AuthContext, LanguageProvider, appearance & event theme runtime',
    repoFiles: [
      'src/main.tsx',
      'src/App.tsx',
      'src/context/AuthContext.tsx',
      'src/i18n/i18n.ts',
      'src/themes/eventTheme.ts',
    ],
  },
  {
    id: 'supabase-rpc',
    groupId: 'core-platform',
    name: 'Supabase Database & RPC Engine',
    codeRef: 'supabase.ts — auth, attempts, user management',
    description: 'Primary PostgreSQL client, auth session queries, attempt RPCs, and role guards',
    repoFiles: ['src/lib/db/supabase.ts'],
  },
  {
    id: 'blackwall-guard',
    groupId: 'core-platform',
    name: 'Blackwall Session Guard API',
    codeRef: 'api/_blackwall.js & blackwall.ts',
    description: 'Single-session enforcement API and client telemetry reporter',
    repoFiles: ['api/_blackwall.js', 'src/lib/blackwall.ts'],
  },

  // 2. Edge Functions & External Integrations
  {
    id: 'ai-chat-edge',
    groupId: 'edge-external',
    name: 'AI Study Assistant Edge Function',
    codeRef: 'supabase/functions/ai-chat',
    description: 'Medical study assistant edge endpoint consumed by aiClient.ts',
    repoFiles: ['supabase/functions/ai-chat/index.ts', 'src/lib/aiClient.ts'],
  },
  {
    id: 'materi-sync-edge',
    groupId: 'edge-external',
    name: 'Materials Sync Edge Function',
    codeRef: 'supabase/functions/materi-sync',
    description: 'Automated & admin-triggered curriculum indexer from Google Drive',
    repoFiles: ['supabase/functions/materi-sync/index.ts'],
  },
  {
    id: 'google-drive-upstream',
    groupId: 'edge-external',
    name: 'Google Drive Sync Upstream',
    codeRef: 'External storage source for materi-sync',
    description: 'Google Drive API v3 upstream repository for slide decks and study PDFs',
    repoFiles: ['supabase/functions/materi-sync/index.ts'],
  },

  // 3. Student Study & Content
  {
    id: 'materials-catalog',
    groupId: 'student-study',
    name: 'Materials Catalog',
    codeRef: 'Materials.tsx / materials.ts',
    description: 'Cached module catalog browser, search index, and bookmark hydration',
    repoFiles: ['src/pages/Materials.tsx', 'src/lib/materials.ts'],
  },
  {
    id: 'course-scroll',
    groupId: 'student-study',
    name: 'Course Scroll',
    codeRef: 'CourseScroll.tsx',
    description: 'Continuous vertical lecture & curriculum progression view',
    repoFiles: ['src/pages/CourseScroll.tsx'],
  },
  {
    id: 'schedule-calendar',
    groupId: 'student-study',
    name: 'Schedule & Calendar Export',
    codeRef: 'Schedule.tsx / calendar.ts',
    description: 'Block timetable renderer and RFC-5545 .ics calendar exporter',
    repoFiles: ['src/pages/Schedule.tsx', 'src/lib/calendar.ts'],
  },

  // 4. Practice & Virtual Labs
  {
    id: 'practice-attempt',
    groupId: 'practice-labs',
    name: 'Practice Packs & Attempt Engine',
    codeRef: 'Practice.tsx / attempt.ts',
    description: 'Timed MCQ/vignette packs, local answer buffering, and Supabase attempt RPCs',
    repoFiles: ['src/pages/practice/Practice.tsx', 'src/lib/attempt.ts'],
  },
  {
    id: 'virtual-lab-atlas',
    groupId: 'practice-labs',
    name: 'Virtual Lab & Anatomy Atlas',
    codeRef: 'VirtualLab.tsx / Atlas.tsx',
    description: 'Interactive anatomical specimen viewer and Virtual Lab hub',
    repoFiles: ['src/pages/lab/VirtualLab.tsx', 'src/pages/lab/Atlas.tsx'],
  },
  {
    id: 'skills-lab',
    groupId: 'practice-labs',
    name: 'Skills Lab & Session Checklists',
    codeRef: 'SkillsLab.tsx / SkillsSession.tsx',
    description: 'OSCE clinical skills lobby, timer sessions, and checklists.ts evaluator',
    repoFiles: [
      'src/pages/lab/SkillsLab.tsx',
      'src/pages/lab/SkillsSession.tsx',
      'src/lib/skillsLab/checklists.ts',
    ],
  },
  {
    id: 'histology-atlas',
    groupId: 'practice-labs',
    name: 'Histology Atlas & Marker Editor',
    codeRef: 'Histology.tsx / HistologyEdit.tsx',
    description: 'High-zoom slide tile viewer and interactive annotation marker editor',
    repoFiles: ['src/pages/histology/Histology.tsx', 'src/pages/histology/HistologyEdit.tsx'],
  },

  // 5. Admin & Pendik Operations
  {
    id: 'admin-dashboard',
    groupId: 'admin-ops',
    name: 'Admin Dashboard & Sync Trigger',
    codeRef: 'Admin.tsx',
    description: 'Pendik operations console and manual materi-sync invocation controls',
    repoFiles: ['src/pages/admin/Admin.tsx'],
  },
  {
    id: 'user-manager',
    groupId: 'admin-ops',
    name: 'User Manager RPCs',
    codeRef: 'UserManager.tsx',
    description: 'Student cohort provisioning, role updates, and Blackwall session resets',
    repoFiles: ['src/pages/admin/UserManager.tsx'],
  },
  {
    id: 'docs-import',
    groupId: 'admin-ops',
    name: 'Docs Import Parser & Review Pipeline',
    codeRef: 'parse.ts / review.ts',
    description: 'Structured question extraction parser and editorial review workflow',
    repoFiles: ['src/lib/docsImport/parse.ts', 'src/lib/docsImport/review.ts'],
  },
];

// ---------------------------------------------------------------------------------------------------------------------
// Real data only. Everything below comes from /api/status (api/status.js): live probes run on the server, and the history
// (latency, AI calls, sync runs, daily uptime, incidents) comes from PenPro's database through status_summary().
// Where nothing has been recorded yet, values are null and the page says so instead of inventing numbers.
// ---------------------------------------------------------------------------------------------------------------------

interface ApiComponent {
  status: ServiceStatus;
  latency_ms: number | null;
  http_code: string;
  note?: string;
}

interface ApiSummary {
  range: string;
  step_s: number;
  latency: { t: string; db_p50: number | null; db_p95: number | null; db_p99: number | null; web_p95: number | null; ai_p95: number | null }[] | null;
  edge: { t: string; ai_calls: number; ai_error_pct: number | null; sync_s: number | null }[] | null;
  daily: Record<string, { date: string; samples: number; up: number; worst: ServiceStatus }[]>;
  incidents: { kind: 'probe' | 'lockdown' | 'sync'; component: string; started: string; ended: string | null; severity: ServiceStatus }[];
  ai: { p95_24h: number | null; calls_24h: number };
  coverage: { first_sample: string | null; samples_90d: number };
}

export interface ApiStatus {
  checked_at: string;
  range: TimeRange;
  recording: boolean;
  recorded: boolean;
  components: Record<string, ApiComponent>;
  sync: { last_at: string | null; last_duration_ms: number | null; running_since: string | null } | null;
  summary: ApiSummary | null;
  summary_error?: string;
  error?: string;
}

export async function fetchStatus(range: TimeRange): Promise<ApiStatus> {
  const res = await fetch(`/api/status?range=${range}`, { headers: { accept: 'application/json' } });
  const body = (await res.json().catch(() => null)) as ApiStatus | null;
  if (!res.ok || !body) {
    throw new Error(body?.error || `HTTP ${res.status}`);
  }
  return body;
}

const TZ = 'Asia/Jakarta';

function ymdJakarta(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function fmtTime(iso: string, range: TimeRange): string {
  const d = new Date(iso);
  if (range === '1h' || range === '6h' || range === '24h') {
    return d.toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return d.toLocaleDateString('en-GB', { timeZone: TZ, month: 'short', day: 'numeric' });
}

function fmtDateTime(iso: string): string {
  return (
    new Date(iso).toLocaleString('en-GB', {
      timeZone: TZ,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) + ' WIB'
  );
}

function fmtDuration(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000));
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h < 48) return m ? `${h}h ${m}m` : `${h}h`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

const nonNull = (xs: (number | null | undefined)[]): { v: number }[] =>
  xs.filter((x): x is number => typeof x === 'number').map((v) => ({ v }));

const COMPONENT_NAME = new Map(COMPONENT_SEEDS.map((s) => [s.id, s.name]));

function incidentTitle(kind: 'probe' | 'lockdown' | 'sync', component: string, severity: ServiceStatus): string {
  if (kind === 'lockdown') return 'Blackwall Lockdown (Black ICE) active';
  if (kind === 'sync') return 'Materi sync run stopped before finishing';
  const name = COMPONENT_NAME.get(component) ?? component;
  return `${name}: ${STATUS_META[severity].label.toLowerCase()} detected by probe`;
}

function buildIncidents(summary: ApiSummary | null): Incident[] {
  if (!summary) return [];
  const now = Date.now();
  return summary.incidents.map((inc, i) => {
    const started = Date.parse(inc.started);
    const ended = inc.ended ? Date.parse(inc.ended) : null;
    const title = incidentTitle(inc.kind, inc.component, inc.severity);
    const source =
      inc.kind === 'probe'
        ? 'Server-side probe from this status page.'
        : inc.kind === 'lockdown'
          ? 'Blackwall event log (lockdown_on / lockdown_off).'
          : 'material_sync_runs: the run stalled and was taken over, or a safety check stopped it.';
    const updates: IncidentUpdate[] = [];
    if (ended != null) {
      updates.push({ timestamp: inc.ended as string, phase: 'Resolved', message: 'Back to normal.' });
    }
    updates.push({ timestamp: inc.started, phase: 'Investigating', message: `Started. Source: ${source}` });
    return {
      id: `${inc.kind.toUpperCase()}-${ymdJakarta(new Date(started)).replace(/-/g, '')}-${String(summary.incidents.length - i).padStart(2, '0')}`,
      title,
      severity: inc.severity,
      active: ended == null,
      startedAt: inc.started,
      resolvedAt: inc.ended ?? undefined,
      durationText: ended != null ? fmtDuration(ended - started) : `ongoing for ${fmtDuration(now - started)}`,
      affectedComponentIds: [inc.component],
      affectedLabels: [COMPONENT_NAME.get(inc.component) ?? inc.component],
      updates,
      daysAgo: Math.floor((now - started) / 86_400_000),
    };
  });
}

function build90Days(
  rows: { date: string; samples: number; up: number; worst: ServiceStatus }[] | undefined,
  incidents: ApiSummary['incidents'],
  componentId: string
): DailyUptimeEntry[] {
  const byDate = new Map((rows ?? []).map((r) => [r.date, r]));
  const out: DailyUptimeEntry[] = [];
  const today = Date.now();
  for (let i = 89; i >= 0; i--) {
    const date = ymdJakarta(new Date(today - i * 86_400_000));
    const r = byDate.get(date);
    const inc = incidents.find((x) => x.component === componentId && ymdJakarta(new Date(x.started)) === date);
    if (!r || r.samples === 0) {
      out.push({ date, hasData: false, uptimePct: null, downtimeMinutes: null, samples: 0, status: 'operational' });
      continue;
    }
    const pct = (100 * r.up) / r.samples;
    out.push({
      date,
      hasData: true,
      uptimePct: Number(pct.toFixed(2)),
      downtimeMinutes: Math.round(((r.samples - r.up) / r.samples) * 1440),
      samples: r.samples,
      status: r.worst,
      incidentTitle: inc ? incidentTitle(inc.kind, inc.component, inc.severity) : undefined,
    });
  }
  return out;
}

export function buildStatusSnapshot(api: ApiStatus | null, range: TimeRange, error?: string): StatusSnapshot {
  const summary = api?.summary ?? null;
  const incidents = buildIncidents(summary);

  const components: ServiceComponent[] = COMPONENT_SEEDS.map((seed) => {
    const live = api?.components[seed.id];
    const history90d = build90Days(summary?.daily[seed.id], summary?.incidents ?? [], seed.id);
    const withData = history90d.filter((d) => d.hasData);
    const totalSamples = withData.reduce((a, d) => a + d.samples, 0);
    const upSamples = withData.reduce((a, d) => a + ((d.uptimePct ?? 0) / 100) * d.samples, 0);
    return {
      id: seed.id,
      groupId: seed.groupId,
      name: seed.name,
      codeRef: seed.codeRef,
      description: seed.description,
      repoFiles: seed.repoFiles,
      status: live?.status ?? 'major_outage',
      latencyMs: live ? live.latency_ms : null,
      httpCode: live?.http_code ?? (api ? 'NO DATA' : 'UNREACHABLE'),
      statusNote: live?.note,
      sla90d: totalSamples ? Number(((100 * upSamples) / totalSamples).toFixed(2)) : null,
      history90d,
    };
  });

  const groups: ServiceGroup[] = GROUP_DEFINITIONS.map((g) => ({
    ...g,
    components: components.filter((c) => c.groupId === g.id),
  }));

  const operationalCount = components.filter((c) => c.status === 'operational').length;
  const totalCount = components.length;
  let overallStatus: ServiceStatus = 'operational';
  for (const comp of components) {
    if (STATUS_META[comp.status].severityOrder > STATUS_META[overallStatus].severityOrder) {
      overallStatus = comp.status;
    }
  }

  let overallTitle = 'All PenPro Systems Operational';
  let overallSubtitle = `All ${totalCount} components answered their live checks just now.`;
  if (!api) {
    overallTitle = 'Status Unavailable';
    overallSubtitle = `The status API did not answer${error ? ` (${error})` : ''}. Nothing below is current.`;
  } else if (overallStatus === 'degraded') {
    overallTitle = 'Degraded Performance Across PenPro Services';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components are slow or partly impaired.`;
  } else if (overallStatus === 'partial_outage') {
    overallTitle = 'Partial System Outage Detected';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components failing or impaired.`;
  } else if (overallStatus === 'major_outage') {
    overallTitle = 'Major Service Outage Active';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components failing their live checks.`;
  }

  const latencySeries: LatencySeriesPoint[] = (summary?.latency ?? []).map((p) => ({
    time: fmtTime(p.t, range),
    supabaseP50: p.db_p50,
    supabaseP95: p.db_p95,
    supabaseP99: p.db_p99,
    webP95: p.web_p95,
    aiChatP95: p.ai_p95,
  }));
  const edgeSyncSeries: EdgeSyncSeriesPoint[] = (summary?.edge ?? []).map((p) => ({
    time: fmtTime(p.t, range),
    aiInvocations: p.ai_calls,
    aiErrorRate: p.ai_error_pct,
    materiSyncDurationSec: p.sync_s,
  }));

  const slaValues = components.map((c) => c.sla90d).filter((x): x is number => x != null);
  const globalSla90d = slaValues.length
    ? Number((slaValues.reduce((a, b) => a + b, 0) / slaValues.length).toFixed(2))
    : null;

  const lastDbP95 = [...latencySeries].reverse().find((p) => p.supabaseP95 != null)?.supabaseP95 ?? null;
  const supabaseNow = components.find((c) => c.id === 'supabase-rpc')?.latencyMs ?? null;
  const drive = components.find((c) => c.id === 'google-drive-upstream');

  const stats: GlobalStatSummary = {
    globalSla90d,
    supabaseP95Ms: lastDbP95 ?? supabaseNow,
    aiChatLatencyMs: summary?.ai.p95_24h ?? null,
    aiCalls24h: summary?.ai.calls_24h ?? 0,
    lastMateriSyncTime: api?.sync?.last_at ? fmtDateTime(api.sync.last_at) : '—',
    lastMateriSyncSuccess: drive?.status === 'operational',
    lastMateriSyncLabel:
      drive?.status === 'operational' ? 'SYNC OK' : drive?.status === 'partial_outage' ? 'SYNC FAILED' : drive ? 'SYNC DELAYED' : 'NO DATA',
    slaSparkline: nonNull(
      components
        .find((c) => c.id === 'web-app-shell')
        ?.history90d.slice(-12)
        .map((d) => d.uptimePct) ?? []
    ),
    supabaseSparkline: nonNull(latencySeries.slice(-12).map((p) => p.supabaseP95)),
    aiChatSparkline: nonNull(latencySeries.slice(-12).map((p) => p.aiChatP95)),
    syncDurationSparkline: nonNull(edgeSyncSeries.map((p) => p.materiSyncDurationSec)),
  };

  return {
    groups,
    incidents,
    latencySeries,
    edgeSyncSeries,
    stats,
    overallStatus: api ? overallStatus : 'major_outage',
    overallTitle,
    overallSubtitle,
    operationalCount: api ? operationalCount : 0,
    totalCount,
    recording: api?.recording ?? false,
    coverageSince: summary?.coverage.first_sample ?? null,
    lastUpdated: api
      ? new Date(api.checked_at).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
      : '—',
    error: error ?? api?.summary_error,
  };
}

export function getGroupWorstStatus(group: ServiceGroup): ServiceStatus {
  let worst: ServiceStatus = 'operational';
  for (const comp of group.components) {
    if (STATUS_META[comp.status].severityOrder > STATUS_META[worst].severityOrder) {
      worst = comp.status;
    }
  }
  return worst;
}
