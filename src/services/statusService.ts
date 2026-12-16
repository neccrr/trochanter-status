export type ServiceStatus =
  | 'operational'
  | 'degraded'
  | 'partial_outage'
  | 'major_outage'
  | 'maintenance';

export type TimeRange = '1h' | '6h' | '24h' | '7d' | '90d';
export type RefreshInterval = 0 | 10 | 30 | 60;

export type OutagePresetId =
  | 'operational'
  | 'supabase-degradation'
  | 'blackwall-outage'
  | 'gdrive-sync-failure'
  | 'ai-chat-outage';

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
  date: string; // YYYY-MM-DD
  uptimePct: number;
  downtimeMinutes: number;
  status: ServiceStatus;
  incidentId?: string;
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
  latencyMs: number;
  httpCode: string;
  sla90d: number;
  statusNote?: string;
  probeMode: 'live' | 'simulated';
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
  supabaseP50: number;
  supabaseP95: number;
  supabaseP99: number;
  blackwallP95: number;
  aiChatP95: number;
}

export interface EdgeSyncSeriesPoint {
  time: string;
  aiInvocations: number;
  aiErrorRate: number;
  materiSyncDurationSec: number;
}

export interface GlobalStatSummary {
  globalSla90d: number;
  supabaseP95Ms: number;
  aiChatLatencyMs: number;
  lastMateriSyncTime: string;
  lastMateriSyncSuccess: boolean;
  lastMateriSyncLabel: string;
  slaSparkline: { v: number }[];
  supabaseSparkline: { v: number }[];
  aiChatSparkline: { v: number }[];
  syncDurationSparkline: { v: number }[];
}

export interface OutagePreset {
  id: OutagePresetId;
  label: string;
  badge: string;
  summary: string;
  cascadeSummary: string[];
}

export interface ProbeResult {
  componentId: string;
  ok: boolean;
  latencyMs: number;
  httpCode: string;
  status: ServiceStatus;
  source: 'live' | 'simulated';
  checkedAt: string;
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
  liveProbesEnabled: boolean;
  lastUpdated: string;
}

export const OUTAGE_PRESETS: OutagePreset[] = [
  {
    id: 'operational',
    label: 'All Operational',
    badge: 'Healthy',
    summary: 'Restore baseline telemetry across all 16 PenPro services.',
    cascadeSummary: ['All Core, Edge, Study, Lab, and Admin services operational'],
  },
  {
    id: 'supabase-degradation',
    label: 'Supabase RPC Degradation',
    badge: 'Cascade',
    summary: 'Simulates Postgres RPC pool saturation on supabase.ts.',
    cascadeSummary: [
      'Supabase Database & RPC Engine → Degraded',
      'Web App Shell & Routing (AuthContext.tsx) → Degraded',
      'Practice Packs & Attempt Engine (attempt.ts) → Degraded',
      'User Manager RPCs (UserManager.tsx) → Degraded',
    ],
  },
  {
    id: 'blackwall-outage',
    label: 'Blackwall API Outage',
    badge: 'Auth Impact',
    summary: 'Simulates 503 failure on api/_blackwall.js session guard.',
    cascadeSummary: [
      'Blackwall Session Guard API → Major Outage',
      'Web App Shell & Routing (Auth Session Context) → Partial Outage',
    ],
  },
  {
    id: 'gdrive-sync-failure',
    label: 'Google Drive / materi-sync Failure',
    badge: 'Isolated',
    summary: 'Simulates Google Drive 429 rate limits blocking materi-sync.',
    cascadeSummary: [
      'Google Drive Sync Upstream → Major Outage',
      'Materials Sync Edge Function → Partial Outage',
      'Admin Dashboard & Sync Trigger → Degraded',
      'Materials Catalog → Remains Operational (cached catalog)',
    ],
  },
  {
    id: 'ai-chat-outage',
    label: 'AI Edge Function (ai-chat) Outage',
    badge: 'Edge',
    summary: 'Simulates timeout on supabase/functions/ai-chat without affecting labs.',
    cascadeSummary: [
      'AI Study Assistant Edge Function → Major Outage',
      'Study Content & Virtual Labs → Remain Operational',
    ],
  },
];

interface ComponentSeed {
  id: string;
  groupId: string;
  name: string;
  codeRef: string;
  description: string;
  repoFiles: string[];
  baseLatencyMs: number;
  baseSla: number;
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
    baseLatencyMs: 24,
    baseSla: 99.99,
  },
  {
    id: 'supabase-rpc',
    groupId: 'core-platform',
    name: 'Supabase Database & RPC Engine',
    codeRef: 'supabase.ts — auth, attempts, user management',
    description: 'Primary PostgreSQL client, auth session queries, attempt RPCs, and role guards',
    repoFiles: ['src/lib/db/supabase.ts'],
    baseLatencyMs: 42,
    baseSla: 99.97,
  },
  {
    id: 'blackwall-guard',
    groupId: 'core-platform',
    name: 'Blackwall Session Guard API',
    codeRef: 'api/_blackwall.js & blackwall.ts',
    description: 'Single-session enforcement API and client telemetry reporter',
    repoFiles: ['api/_blackwall.js', 'src/lib/blackwall.ts'],
    baseLatencyMs: 31,
    baseSla: 99.95,
  },

  // 2. Edge Functions & External Integrations
  {
    id: 'ai-chat-edge',
    groupId: 'edge-external',
    name: 'AI Study Assistant Edge Function',
    codeRef: 'supabase/functions/ai-chat',
    description: 'Medical study assistant edge endpoint consumed by aiClient.ts',
    repoFiles: ['supabase/functions/ai-chat/index.ts', 'src/lib/aiClient.ts'],
    baseLatencyMs: 340,
    baseSla: 99.91,
  },
  {
    id: 'materi-sync-edge',
    groupId: 'edge-external',
    name: 'Materials Sync Edge Function',
    codeRef: 'supabase/functions/materi-sync',
    description: 'Automated & admin-triggered curriculum indexer from Google Drive',
    repoFiles: ['supabase/functions/materi-sync/index.ts'],
    baseLatencyMs: 185,
    baseSla: 99.93,
  },
  {
    id: 'google-drive-upstream',
    groupId: 'edge-external',
    name: 'Google Drive Sync Upstream',
    codeRef: 'External storage source for materi-sync',
    description: 'Google Drive API v3 upstream repository for slide decks and study PDFs',
    repoFiles: ['supabase/functions/materi-sync/index.ts'],
    baseLatencyMs: 128,
    baseSla: 99.92,
  },

  // 3. Student Study & Content
  {
    id: 'materials-catalog',
    groupId: 'student-study',
    name: 'Materials Catalog',
    codeRef: 'Materials.tsx / materials.ts',
    description: 'Cached module catalog browser, search index, and bookmark hydration',
    repoFiles: ['src/pages/Materials.tsx', 'src/lib/materials.ts'],
    baseLatencyMs: 29,
    baseSla: 99.99,
  },
  {
    id: 'course-scroll',
    groupId: 'student-study',
    name: 'Course Scroll',
    codeRef: 'CourseScroll.tsx',
    description: 'Continuous vertical lecture & curriculum progression view',
    repoFiles: ['src/pages/CourseScroll.tsx'],
    baseLatencyMs: 26,
    baseSla: 99.99,
  },
  {
    id: 'schedule-calendar',
    groupId: 'student-study',
    name: 'Schedule & Calendar Export',
    codeRef: 'Schedule.tsx / calendar.ts',
    description: 'Block timetable renderer and RFC-5545 .ics calendar exporter',
    repoFiles: ['src/pages/Schedule.tsx', 'src/lib/calendar.ts'],
    baseLatencyMs: 21,
    baseSla: 100.0,
  },

  // 4. Practice & Virtual Labs
  {
    id: 'practice-attempt',
    groupId: 'practice-labs',
    name: 'Practice Packs & Attempt Engine',
    codeRef: 'Practice.tsx / attempt.ts',
    description: 'Timed MCQ/vignette packs, local answer buffering, and Supabase attempt RPCs',
    repoFiles: ['src/pages/practice/Practice.tsx', 'src/lib/attempt.ts'],
    baseLatencyMs: 48,
    baseSla: 99.97,
  },
  {
    id: 'virtual-lab-atlas',
    groupId: 'practice-labs',
    name: 'Virtual Lab & Anatomy Atlas',
    codeRef: 'VirtualLab.tsx / Atlas.tsx',
    description: 'Interactive anatomical specimen viewer and Virtual Lab hub',
    repoFiles: ['src/pages/lab/VirtualLab.tsx', 'src/pages/lab/Atlas.tsx'],
    baseLatencyMs: 54,
    baseSla: 99.98,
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
    baseLatencyMs: 36,
    baseSla: 99.98,
  },
  {
    id: 'histology-atlas',
    groupId: 'practice-labs',
    name: 'Histology Atlas & Marker Editor',
    codeRef: 'Histology.tsx / HistologyEdit.tsx',
    description: 'High-zoom slide tile viewer and interactive annotation marker editor',
    repoFiles: ['src/pages/histology/Histology.tsx', 'src/pages/histology/HistologyEdit.tsx'],
    baseLatencyMs: 62,
    baseSla: 99.94,
  },

  // 5. Admin & Pendik Operations
  {
    id: 'admin-dashboard',
    groupId: 'admin-ops',
    name: 'Admin Dashboard & Sync Trigger',
    codeRef: 'Admin.tsx',
    description: 'Pendik operations console and manual materi-sync invocation controls',
    repoFiles: ['src/pages/admin/Admin.tsx'],
    baseLatencyMs: 39,
    baseSla: 99.96,
  },
  {
    id: 'user-manager',
    groupId: 'admin-ops',
    name: 'User Manager RPCs',
    codeRef: 'UserManager.tsx',
    description: 'Student cohort provisioning, role updates, and Blackwall session resets',
    repoFiles: ['src/pages/admin/UserManager.tsx'],
    baseLatencyMs: 51,
    baseSla: 99.97,
  },
  {
    id: 'docs-import',
    groupId: 'admin-ops',
    name: 'Docs Import Parser & Review Pipeline',
    codeRef: 'parse.ts / review.ts',
    description: 'Structured question extraction parser and editorial review workflow',
    repoFiles: ['src/lib/docsImport/parse.ts', 'src/lib/docsImport/review.ts'],
    baseLatencyMs: 44,
    baseSla: 99.99,
  },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatIsoRelative(daysAgo: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function getHistoricalIncidents(): Incident[] {
  return [
    {
      id: 'INC-2026-041',
      title: 'Google Drive API rate limit delaying materi-sync',
      severity: 'partial_outage',
      active: false,
      daysAgo: 6,
      startedAt: formatIsoRelative(6, 9, 14),
      resolvedAt: formatIsoRelative(6, 9, 32),
      durationText: '18m',
      affectedComponentIds: ['google-drive-upstream', 'materi-sync-edge', 'admin-dashboard'],
      affectedLabels: [
        'Google Drive Sync Upstream',
        'Materials Sync Edge Function',
        'Admin Dashboard & Sync Trigger',
      ],
      updates: [
        {
          timestamp: formatIsoRelative(6, 9, 32),
          phase: 'Resolved',
          message:
            'Drive API quota bucket replenished and incremental materi-sync completed with 0 missing files. Cached Materials Catalog stayed online throughout.',
        },
        {
          timestamp: formatIsoRelative(6, 9, 25),
          phase: 'Monitoring',
          message:
            'Applied exponential backoff and chunked folder traversal in supabase/functions/materi-sync. Watching sync queue drain.',
        },
        {
          timestamp: formatIsoRelative(6, 9, 19),
          phase: 'Identified',
          message:
            'Google Drive v3 upstream returned HTTP 429 userRateLimitExceeded during bulk Pendik curriculum re-index.',
        },
        {
          timestamp: formatIsoRelative(6, 9, 14),
          phase: 'Investigating',
          message:
            'Admin sync triggers reported delayed completion; investigating Drive upstream response codes.',
        },
      ],
    },
    {
      id: 'INC-2026-038',
      title: 'Elevated latency on ai-chat Edge Function',
      severity: 'degraded',
      active: false,
      daysAgo: 19,
      startedAt: formatIsoRelative(19, 14, 40),
      resolvedAt: formatIsoRelative(19, 15, 4),
      durationText: '24m',
      affectedComponentIds: ['ai-chat-edge'],
      affectedLabels: ['AI Study Assistant Edge Function'],
      updates: [
        {
          timestamp: formatIsoRelative(19, 15, 4),
          phase: 'Resolved',
          message:
            'p95 latency stabilized below 360ms across all Deno edge regions. Core study and lab routes remained unaffected.',
        },
        {
          timestamp: formatIsoRelative(19, 14, 53),
          phase: 'Monitoring',
          message:
            'Reduced prompt context window overhead in ai-chat and shifted traffic to warm edge isolates.',
        },
        {
          timestamp: formatIsoRelative(19, 14, 46),
          phase: 'Identified',
          message:
            'Cold-start bursts combined with upstream inference queueing pushed ai-chat p95 latency above 1,850ms.',
        },
        {
          timestamp: formatIsoRelative(19, 14, 40),
          phase: 'Investigating',
          message:
            'Alert triggered on AI Study Assistant response duration threshold (>1,200ms p95).',
        },
      ],
    },
    {
      id: 'INC-2026-033',
      title: 'Scheduled Histology Atlas marker migration',
      severity: 'maintenance',
      active: false,
      daysAgo: 34,
      startedAt: formatIsoRelative(34, 2, 0),
      resolvedAt: formatIsoRelative(34, 2, 12),
      durationText: '12m',
      affectedComponentIds: ['histology-atlas', 'supabase-rpc'],
      affectedLabels: ['Histology Atlas & Marker Editor', 'Supabase Database & RPC Engine'],
      updates: [
        {
          timestamp: formatIsoRelative(34, 2, 12),
          phase: 'Resolved',
          message:
            'Marker coordinate schema v3 backfilled and verified in Histology.tsx & HistologyEdit.tsx.',
        },
        {
          timestamp: formatIsoRelative(34, 2, 5),
          phase: 'Monitoring',
          message:
            'Read-only mode lifted after index revalidation; confirming marker write RPC latency.',
        },
        {
          timestamp: formatIsoRelative(34, 2, 0),
          phase: 'Identified',
          message:
            'Planned maintenance window started for Histology Atlas pin coordinate normalization.',
        },
      ],
    },
    {
      id: 'INC-2026-024',
      title: 'Blackwall session validation spike during cohort exam',
      severity: 'partial_outage',
      active: false,
      daysAgo: 58,
      startedAt: formatIsoRelative(58, 8, 5),
      resolvedAt: formatIsoRelative(58, 8, 14),
      durationText: '9m',
      affectedComponentIds: ['blackwall-guard', 'web-app-shell'],
      affectedLabels: ['Blackwall Session Guard API', 'Web App Shell & Routing'],
      updates: [
        {
          timestamp: formatIsoRelative(58, 8, 14),
          phase: 'Resolved',
          message:
            'Session lease cache warmed and api/_blackwall.js p95 latency returned to 32ms.',
        },
        {
          timestamp: formatIsoRelative(58, 8, 9),
          phase: 'Identified',
          message:
            'Simultaneous login burst caused transient lock contention on session verification checks.',
        },
        {
          timestamp: formatIsoRelative(58, 8, 5),
          phase: 'Investigating',
          message:
            'Elevated 503 responses detected on Blackwall session guard during morning OSCE briefing.',
        },
      ],
    },
  ];
}

function build90DayHistory(
  componentId: string,
  activeStatus: ServiceStatus,
  activeIncident: Incident | null,
  historicalIncidents: Incident[]
): DailyUptimeEntry[] {
  const entries: DailyUptimeEntry[] = [];
  const today = new Date();

  for (let idx = 0; idx < 90; idx++) {
    const daysAgo = 89 - idx;
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    const dateStr = formatDateYmd(d);

    // Check if an incident occurred on this day for this component
    const matchingHistorical = historicalIncidents.find(
      (inc) => inc.daysAgo === daysAgo && inc.affectedComponentIds.includes(componentId)
    );

    if (daysAgo === 0 && activeStatus !== 'operational' && activeIncident) {
      const downtime =
        activeStatus === 'major_outage' ? 14 : activeStatus === 'partial_outage' ? 8 : 4;
      const uptimePct = Number((100 - (downtime / 1440) * 100).toFixed(2));
      entries.push({
        date: dateStr,
        uptimePct,
        downtimeMinutes: downtime,
        status: activeStatus,
        incidentId: activeIncident.id,
        incidentTitle: activeIncident.title,
      });
      continue;
    }

    if (matchingHistorical) {
      const mins = parseInt(matchingHistorical.durationText, 10) || 12;
      const uptimePct = Number((100 - (mins / 1440) * 100).toFixed(2));
      entries.push({
        date: dateStr,
        uptimePct,
        downtimeMinutes: mins,
        status: matchingHistorical.severity,
        incidentId: matchingHistorical.id,
        incidentTitle: matchingHistorical.title,
      });
      continue;
    }

    // Deterministic subtle micro-jitter on rare baseline days to keep 90-day SLA realistic (~99.96%)
    const seed = hashString(`${componentId}:${dateStr}`);
    if (seed % 197 === 0) {
      entries.push({
        date: dateStr,
        uptimePct: 99.86,
        downtimeMinutes: 2,
        status: 'degraded',
        incidentTitle: 'Transient edge cold-start latency spike',
      });
    } else {
      entries.push({
        date: dateStr,
        uptimePct: 100.0,
        downtimeMinutes: 0,
        status: 'operational',
      });
    }
  }

  return entries;
}

function buildActiveIncidentForPreset(preset: OutagePresetId): Incident | null {
  const nowIso = new Date().toISOString();
  const twoMinAgo = new Date(Date.now() - 120_000).toISOString();

  switch (preset) {
    case 'operational':
      return null;
    case 'supabase-degradation':
      return {
        id: 'INC-LIVE-SUPA',
        title: 'Supabase RPC connection pool saturation impacting Auth, Practice & User Manager',
        severity: 'degraded',
        active: true,
        startedAt: twoMinAgo,
        durationText: '2m (Ongoing)',
        affectedComponentIds: [
          'supabase-rpc',
          'web-app-shell',
          'practice-attempt',
          'user-manager',
        ],
        affectedLabels: [
          'Supabase Database & RPC Engine',
          'Web App Shell & Routing',
          'Practice Packs & Attempt Engine',
          'User Manager RPCs',
        ],
        updates: [
          {
            timestamp: nowIso,
            phase: 'Identified',
            message:
              'PgBouncer pool exhaustion on supabase.ts RPC engine is cascading elevated tail latency into AuthContext.tsx, attempt.ts, and UserManager.tsx.',
          },
          {
            timestamp: twoMinAgo,
            phase: 'Investigating',
            message:
              'Simulated alert triggered: Supabase RPC p95 crossed 450ms threshold.',
          },
        ],
      };
    case 'blackwall-outage':
      return {
        id: 'INC-LIVE-BW',
        title: 'Blackwall Session Guard API (api/_blackwall.js) unreachable — Auth Session Context impacted',
        severity: 'major_outage',
        active: true,
        startedAt: twoMinAgo,
        durationText: '2m (Ongoing)',
        affectedComponentIds: ['blackwall-guard', 'web-app-shell'],
        affectedLabels: ['Blackwall Session Guard API', 'Web App Shell & Routing'],
        updates: [
          {
            timestamp: nowIso,
            phase: 'Identified',
            message:
              'api/_blackwall.js returning HTTP 503. AuthContext.tsx session validation is failing closed for new logins while existing cached views degrade.',
          },
          {
            timestamp: twoMinAgo,
            phase: 'Investigating',
            message:
              'Blackwall heartbeat check failed across edge POPs.',
          },
        ],
      };
    case 'gdrive-sync-failure':
      return {
        id: 'INC-LIVE-SYNC',
        title: 'Google Drive upstream rate-limit blocking materi-sync (cached Materials remain operational)',
        severity: 'partial_outage',
        active: true,
        startedAt: twoMinAgo,
        durationText: '2m (Ongoing)',
        affectedComponentIds: ['google-drive-upstream', 'materi-sync-edge', 'admin-dashboard'],
        affectedLabels: [
          'Google Drive Sync Upstream',
          'Materials Sync Edge Function',
          'Admin Dashboard & Sync Trigger',
        ],
        updates: [
          {
            timestamp: nowIso,
            phase: 'Monitoring',
            message:
              'Google Drive API returning HTTP 429. Admin Sync Trigger and materi-sync are paused; cached Materials Catalog (materials.ts) continues serving students normally.',
          },
          {
            timestamp: twoMinAgo,
            phase: 'Investigating',
            message:
              'materi-sync worker exited with upstream 429 rate-limit error.',
          },
        ],
      };
    case 'ai-chat-outage':
      return {
        id: 'INC-LIVE-AI',
        title: 'AI Study Assistant Edge Function (ai-chat) Major Outage — Study & Labs unaffected',
        severity: 'major_outage',
        active: true,
        startedAt: twoMinAgo,
        durationText: '2m (Ongoing)',
        affectedComponentIds: ['ai-chat-edge'],
        affectedLabels: ['AI Study Assistant Edge Function'],
        updates: [
          {
            timestamp: nowIso,
            phase: 'Identified',
            message:
              'supabase/functions/ai-chat returning HTTP 504 Gateway Timeout. Isolated to AI Help Client (aiClient.ts); Materials, Practice, and Virtual Labs remain fully operational.',
          },
          {
            timestamp: twoMinAgo,
            phase: 'Investigating',
            message:
              'ai-chat edge function error rate reached 100%.',
          },
        ],
      };
  }
}

interface PresetOverride {
  status: ServiceStatus;
  latencyMs: number;
  httpCode: string;
  statusNote: string;
}

function getPresetOverrides(preset: OutagePresetId): Record<string, PresetOverride> {
  switch (preset) {
    case 'operational':
      return {};
    case 'supabase-degradation':
      return {
        'supabase-rpc': {
          status: 'degraded',
          latencyMs: 486,
          httpCode: '200 SLOW',
          statusNote: 'RPC pool saturation',
        },
        'web-app-shell': {
          status: 'degraded',
          latencyMs: 312,
          httpCode: '200 SLOW',
          statusNote: 'AuthContext.tsx session hydration delayed',
        },
        'practice-attempt': {
          status: 'degraded',
          latencyMs: 528,
          httpCode: '200 SLOW',
          statusNote: 'attempt.ts RPC commit latency elevated',
        },
        'user-manager': {
          status: 'degraded',
          latencyMs: 494,
          httpCode: '200 SLOW',
          statusNote: 'Admin cohort RPCs throttled',
        },
      };
    case 'blackwall-outage':
      return {
        'blackwall-guard': {
          status: 'major_outage',
          latencyMs: 0,
          httpCode: '503 ERR',
          statusNote: 'api/_blackwall.js unreachable',
        },
        'web-app-shell': {
          status: 'partial_outage',
          latencyMs: 215,
          httpCode: '503 PARTIAL',
          statusNote: 'Auth Session Context blocked on guard',
        },
      };
    case 'gdrive-sync-failure':
      return {
        'google-drive-upstream': {
          status: 'major_outage',
          latencyMs: 1420,
          httpCode: '429 LIMIT',
          statusNote: 'Drive API v3 quota exceeded',
        },
        'materi-sync-edge': {
          status: 'partial_outage',
          latencyMs: 890,
          httpCode: '502 UPSTREAM',
          statusNote: 'Sync aborted on Drive upstream error',
        },
        'admin-dashboard': {
          status: 'degraded',
          latencyMs: 245,
          httpCode: '200 WARN',
          statusNote: 'Manual Sync Trigger paused',
        },
        'materials-catalog': {
          status: 'operational',
          latencyMs: 32,
          httpCode: '200 OK',
          statusNote: 'Cached catalog serving normally',
        },
      };
    case 'ai-chat-outage':
      return {
        'ai-chat-edge': {
          status: 'major_outage',
          latencyMs: 3000,
          httpCode: '504 TIMEOUT',
          statusNote: 'Upstream inference timeout',
        },
      };
  }
}

export function isLiveProbesEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_LIVE_PROBES === 'true';
}

async function timedFetch(
  url: string,
  options: RequestInit = {},
  timeoutMs = 3500
): Promise<{ ok: boolean; status: number; latencyMs: number; body: unknown }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const body = (res.headers.get('content-type') ?? '').includes('application/json')
      ? await res.json().catch(() => null)
      : null;
    return { ok: res.ok, status: res.status, latencyMs, body };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Probes an Edge Function through this site's own /api/edge-ping, which sends the request server-side.
 * Never call the Edge Functions from the browser: Blackwall rejects this site's origin as bad_origin
 * and auto-blocks the visitor's IP. Resolves null when the server has no URL set for that function.
 */
async function edgePing(
  fn: 'ai-chat' | 'material-sync'
): Promise<{ ok: boolean; status: number; latencyMs: number } | null> {
  const base = (import.meta.env.VITE_EDGE_PING_URL as string | undefined) || '/api/edge-ping';
  const r = await timedFetch(`${base}?fn=${fn}`, { method: 'GET' }, 6500);
  if (r.status === 404) return null;
  const body = r.body as { upstreamStatus?: number | null; latencyMs?: number } | null;
  return {
    ok: r.ok,
    status: body?.upstreamStatus ?? r.status,
    latencyMs: Math.max(1, Math.round(body?.latencyMs ?? r.latencyMs)),
  };
}

/**
 * Runs optional live HTTP/RPC health probes when VITE_ENABLE_LIVE_PROBES=true.
 * Falls back cleanly if endpoints are unset or unreachable in dev/demo mode.
 */
export async function runLiveProbes(): Promise<Record<string, ProbeResult>> {
  if (!isLiveProbesEnabled()) {
    return {};
  }

  const results: Record<string, ProbeResult> = {};
  const checkedAt = new Date().toISOString();

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const blackwallUrl = import.meta.env.VITE_BLACKWALL_PING_URL as string | undefined;

  const tasks: Promise<void>[] = [];

  if (supabaseUrl) {
    tasks.push(
      timedFetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/`, {
        method: 'HEAD',
        headers: supabaseKey ? { apikey: supabaseKey } : {},
      })
        .then((r) => {
          results['supabase-rpc'] = {
            componentId: 'supabase-rpc',
            ok: r.ok || r.status === 401,
            latencyMs: r.latencyMs,
            httpCode: `${r.status} ${r.ok ? 'OK' : 'AUTH'}`,
            status: r.latencyMs > 350 ? 'degraded' : 'operational',
            source: 'live',
            checkedAt,
          };
        })
        .catch(() => {
          results['supabase-rpc'] = {
            componentId: 'supabase-rpc',
            ok: false,
            latencyMs: 0,
            httpCode: 'ERR',
            status: 'major_outage',
            source: 'live',
            checkedAt,
          };
        })
    );
  }

  if (blackwallUrl) {
    tasks.push(
      timedFetch(blackwallUrl, { method: 'GET' })
        .then((r) => {
          results['blackwall-guard'] = {
            componentId: 'blackwall-guard',
            ok: r.ok,
            latencyMs: r.latencyMs,
            httpCode: `${r.status} ${r.ok ? 'OK' : 'WARN'}`,
            status: !r.ok ? 'partial_outage' : r.latencyMs > 250 ? 'degraded' : 'operational',
            source: 'live',
            checkedAt,
          };
        })
        .catch(() => {
          results['blackwall-guard'] = {
            componentId: 'blackwall-guard',
            ok: false,
            latencyMs: 0,
            httpCode: 'ERR',
            status: 'major_outage',
            source: 'live',
            checkedAt,
          };
        })
    );
  }

  tasks.push(
    edgePing('ai-chat')
      .then((r) => {
        if (!r) return;
        results['ai-chat-edge'] = {
          componentId: 'ai-chat-edge',
          ok: r.ok,
          latencyMs: r.latencyMs,
          httpCode: `${r.status} ${r.ok ? 'OK' : 'WARN'}`,
          status: !r.ok ? 'major_outage' : r.latencyMs > 1000 ? 'degraded' : 'operational',
          source: 'live',
          checkedAt,
        };
      })
      .catch(() => {
        results['ai-chat-edge'] = {
          componentId: 'ai-chat-edge',
          ok: false,
          latencyMs: 0,
          httpCode: 'ERR',
          status: 'major_outage',
          source: 'live',
          checkedAt,
        };
      })
  );

  tasks.push(
    edgePing('material-sync')
      .then((r) => {
        if (!r) return;
        results['materi-sync-edge'] = {
          componentId: 'materi-sync-edge',
          ok: r.ok,
          latencyMs: r.latencyMs,
          httpCode: `${r.status} ${r.ok ? 'OK' : 'WARN'}`,
          status: !r.ok ? 'partial_outage' : 'operational',
          source: 'live',
          checkedAt,
        };
      })
      .catch(() => {
        results['materi-sync-edge'] = {
          componentId: 'materi-sync-edge',
          ok: false,
          latencyMs: 0,
          httpCode: 'ERR',
          status: 'partial_outage',
          source: 'live',
          checkedAt,
        };
      })
  );

  await Promise.all(tasks);
  return results;
}

function buildTimeBuckets(range: TimeRange): string[] {
  const now = new Date();
  const points = 24;
  const labels: string[] = [];

  const totalMinutes: Record<TimeRange, number> = {
    '1h': 60,
    '6h': 360,
    '24h': 1440,
    '7d': 10080,
    '90d': 129600,
  };

  const stepMs = (totalMinutes[range] * 60_000) / (points - 1);

  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now.getTime() - i * stepMs);
    if (range === '1h' || range === '6h' || range === '24h') {
      labels.push(
        t.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    } else {
      labels.push(
        t.toLocaleDateString([], {
          month: 'short',
          day: 'numeric',
        })
      );
    }
  }
  return labels;
}

function generateLatencySeries(
  range: TimeRange,
  preset: OutagePresetId,
  tickSeed: number
): LatencySeriesPoint[] {
  const labels = buildTimeBuckets(range);
  return labels.map((time, idx) => {
    const wave = Math.sin((idx + tickSeed) * 0.65) * 6 + Math.cos(idx * 1.1) * 4;
    const isTail = idx >= labels.length - 4;

    let supabaseP50 = Math.round(24 + wave * 0.4);
    let supabaseP95 = Math.round(42 + wave);
    let supabaseP99 = Math.round(74 + wave * 1.5);
    let blackwallP95 = Math.round(31 + wave * 0.7);
    let aiChatP95 = Math.round(335 + wave * 4.5);

    if (preset === 'supabase-degradation' && isTail) {
      const ramp = (idx - (labels.length - 5)) * 0.25;
      supabaseP50 = Math.round(140 + ramp * 90 + wave);
      supabaseP95 = Math.round(290 + ramp * 195 + wave * 2);
      supabaseP99 = Math.round(540 + ramp * 340 + wave * 3);
    }

    if (preset === 'blackwall-outage' && isTail) {
      blackwallP95 = Math.round(420 + (idx - (labels.length - 5)) * 180);
    }

    if (preset === 'ai-chat-outage' && isTail) {
      aiChatP95 = Math.round(1650 + (idx - (labels.length - 5)) * 340);
    }

    return {
      time,
      supabaseP50: Math.max(12, supabaseP50),
      supabaseP95: Math.max(20, supabaseP95),
      supabaseP99: Math.max(35, supabaseP99),
      blackwallP95: Math.max(15, blackwallP95),
      aiChatP95: Math.max(180, aiChatP95),
    };
  });
}

function generateEdgeSyncSeries(
  range: TimeRange,
  preset: OutagePresetId,
  tickSeed: number
): EdgeSyncSeriesPoint[] {
  const labels = buildTimeBuckets(range);
  return labels.map((time, idx) => {
    const isTail = idx >= labels.length - 4;
    const baseInv = Math.round(115 + Math.sin((idx + tickSeed) * 0.55) * 32 + (idx % 3) * 11);
    let aiErrorRate = Number((0.4 + Math.abs(Math.sin(idx * 0.9)) * 0.6).toFixed(2));
    let materiSyncDurationSec = Number((4.2 + Math.abs(Math.cos(idx * 0.7)) * 1.9).toFixed(1));

    if (preset === 'ai-chat-outage' && isTail) {
      aiErrorRate = idx >= labels.length - 2 ? 98.4 : 64.5;
    }

    if (preset === 'gdrive-sync-failure' && isTail) {
      materiSyncDurationSec = Number((18.5 + (idx - (labels.length - 5)) * 4.2).toFixed(1));
    }

    return {
      time,
      aiInvocations: Math.max(40, baseInv),
      aiErrorRate,
      materiSyncDurationSec,
    };
  });
}

export function buildStatusSnapshot(params: {
  preset: OutagePresetId;
  timeRange: TimeRange;
  tickSeed: number;
  liveProbes?: Record<string, ProbeResult>;
}): StatusSnapshot {
  const { preset, timeRange, tickSeed, liveProbes = {} } = params;
  const historicalIncidents = getHistoricalIncidents();
  const activeIncident = buildActiveIncidentForPreset(preset);
  const overrides = getPresetOverrides(preset);

  const components: ServiceComponent[] = COMPONENT_SEEDS.map((seed) => {
    const override = overrides[seed.id];
    const probe = preset === 'operational' ? liveProbes[seed.id] : undefined;

    const jitter = ((hashString(`${seed.id}:${tickSeed}`) % 7) - 3) * 2;
    const status: ServiceStatus = override?.status ?? probe?.status ?? 'operational';
    const latencyMs =
      override?.latencyMs ??
      probe?.latencyMs ??
      Math.max(8, seed.baseLatencyMs + jitter);
    const httpCode = override?.httpCode ?? probe?.httpCode ?? '200 OK';
    const statusNote = override?.statusNote;

    const history90d = build90DayHistory(
      seed.id,
      status,
      activeIncident,
      historicalIncidents
    );

    const avgSla =
      history90d.reduce((acc, day) => acc + day.uptimePct, 0) / history90d.length;

    return {
      id: seed.id,
      groupId: seed.groupId,
      name: seed.name,
      codeRef: seed.codeRef,
      description: seed.description,
      repoFiles: seed.repoFiles,
      status,
      latencyMs,
      httpCode,
      sla90d: Number(avgSla.toFixed(2)),
      statusNote,
      probeMode: probe ? 'live' : 'simulated',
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
  let overallSubtitle = `All ${totalCount} core, edge, study, lab, and admin services are responding within SLA thresholds.`;

  if (overallStatus === 'degraded') {
    overallTitle = 'Degraded Performance Across PenPro Services';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components experiencing elevated latency or throttling.`;
  } else if (overallStatus === 'partial_outage') {
    overallTitle = 'Partial System Outage Detected';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components impacted. Unaffected study modules remain operational.`;
  } else if (overallStatus === 'major_outage') {
    overallTitle = 'Major Service Outage Active';
    overallSubtitle = `${totalCount - operationalCount} of ${totalCount} components impacted. Incident response active below.`;
  }

  const latencySeries = generateLatencySeries(timeRange, preset, tickSeed);
  const edgeSyncSeries = generateEdgeSyncSeries(timeRange, preset, tickSeed);

  const supabaseComp = components.find((c) => c.id === 'supabase-rpc')!;
  const aiComp = components.find((c) => c.id === 'ai-chat-edge')!;
  const syncComp = components.find((c) => c.id === 'materi-sync-edge')!;

  const globalSla90d = Number(
    (components.reduce((sum, c) => sum + c.sla90d, 0) / components.length).toFixed(2)
  );

  const lastSyncDate = new Date(Date.now() - 14 * 60_000);
  const lastMateriSyncTime = lastSyncDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const lastMateriSyncSuccess = syncComp.status === 'operational';
  const lastMateriSyncLabel = lastMateriSyncSuccess
    ? 'SYNC OK'
    : syncComp.status === 'partial_outage'
      ? 'SYNC FAILED'
      : 'SYNC DELAYED';

  const stats: GlobalStatSummary = {
    globalSla90d,
    supabaseP95Ms: latencySeries[latencySeries.length - 1]?.supabaseP95 ?? supabaseComp.latencyMs,
    aiChatLatencyMs: latencySeries[latencySeries.length - 1]?.aiChatP95 ?? aiComp.latencyMs,
    lastMateriSyncTime: `${lastMateriSyncTime} UTC+7`,
    lastMateriSyncSuccess,
    lastMateriSyncLabel,
    slaSparkline: latencySeries.slice(-12).map((_, idx) => ({
      v: Number((globalSla90d - (idx % 3) * 0.01).toFixed(2)),
    })),
    supabaseSparkline: latencySeries.slice(-12).map((p) => ({ v: p.supabaseP95 })),
    aiChatSparkline: latencySeries.slice(-12).map((p) => ({ v: p.aiChatP95 })),
    syncDurationSparkline: edgeSyncSeries.slice(-12).map((p) => ({ v: p.materiSyncDurationSec })),
  };

  const incidents = activeIncident ? [activeIncident, ...historicalIncidents] : historicalIncidents;

  return {
    groups,
    incidents,
    latencySeries,
    edgeSyncSeries,
    stats,
    overallStatus,
    overallTitle,
    overallSubtitle,
    operationalCount,
    totalCount,
    liveProbesEnabled: isLiveProbesEnabled(),
    lastUpdated: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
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
