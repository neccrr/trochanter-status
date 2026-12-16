// Live status of every PenPro component, plus the stored history behind the charts.
//
// Probes run here on the server, never in the visitor's browser: PenPro's Blackwall only accepts origins listed in
// BLACKWALL_ORIGINS, so a browser probe from this site is logged as bad_origin and the visitor's IP gets auto-blocked.
// A server-side request carries no Origin header, which Blackwall lets through.
//
// What each component's status comes from:
//   web-app-shell, course-scroll   GET of the PenPro app (Course Scroll ships inside the app bundle)
//   virtual-lab-atlas              HEAD of /atlas/atlas.json on the app + a read of atlas_type_progress
//   supabase-rpc                   round trip of the status_checks() RPC
//   blackwall-guard                Blackwall mode: Lockdown, failsafe, cron heartbeat
//   ai-chat-edge, materi-sync-edge CORS preflight (OPTIONS) of the Edge Function: no AI call, no sync
//   google-drive-upstream          the latest finished Materi sync run
//   schedule-calendar, user-manager a table read + preflight of calendar-feed / admin-create-user
//   the other features             one read of the table they depend on, timed inside the database
// The result is stored (at most once every 5 minutes, enforced by the database) when STATUS_INGEST_KEY is set, and
// status_summary() turns the stored samples, ai_usage, material_sync_runs and Blackwall events into the charts.

const RANGES = new Set(['1h', '6h', '24h', '7d', '90d']);
const RANK = { operational: 0, maintenance: 1, degraded: 2, partial_outage: 3, major_outage: 4 };
const worst = (...s) => s.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'operational');

function env(...names) {
  return names.map((n) => process.env[n]).find(Boolean);
}

async function timed(url, init = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      ...init,
      signal: controller.signal,
      headers: { 'user-agent': 'trochanter-status/1.0 (+uptime probe)', ...(init.headers || {}) },
    });
    const body = (res.headers.get('content-type') || '').includes('json') ? await res.json().catch(() => null) : null;
    return { ok: res.ok, status: res.status, ms: Date.now() - start, body };
  } catch (err) {
    return { ok: false, status: 0, ms: Date.now() - start, body: null, error: String((err && err.name) || err) };
  } finally {
    clearTimeout(timer);
  }
}

const code = (r) => (r.status ? `${r.status} ${r.ok ? 'OK' : 'ERR'}` : r.error === 'AbortError' ? 'TIMEOUT' : 'ERR');
const httpStatus = (r, slowMs) => (!r.ok ? 'major_outage' : r.ms > slowMs ? 'degraded' : 'operational');

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const range = RANGES.has(params.get('range')) ? params.get('range') : '24h';

  const supabaseUrl = (env('SUPABASE_URL', 'VITE_SUPABASE_URL') || '').replace(/\/$/, '');
  const anonKey = env('SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY');
  const appUrl = (env('PENPRO_APP_URL') || 'https://pendik26.vercel.app/').replace(/\/?$/, '/');
  if (!supabaseUrl || !anonKey) {
    return Response.json({ error: 'SUPABASE_URL and SUPABASE_ANON_KEY are not set' }, { status: 500 });
  }
  const fn = (name, override) => override || `${supabaseUrl}/functions/v1/${name}`;
  const rpc = (name, args) =>
    timed(`${supabaseUrl}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: anonKey, authorization: `Bearer ${anonKey}`, 'content-type': 'application/json' },
      body: JSON.stringify(args || {}),
    }, 10000);
  const preflight = (url) => timed(url, { method: 'OPTIONS' });

  const [app, atlas, checks, ai, sync, calendar, userAdmin] = await Promise.all([
    timed(appUrl, { method: 'GET' }),
    timed(`${appUrl}atlas/atlas.json`, { method: 'HEAD' }),
    rpc('status_checks'),
    preflight(fn('ai-chat', env('AI_CHAT_HEALTH_URL', 'VITE_AI_CHAT_HEALTH_URL'))),
    preflight(fn('material-sync', env('MATERI_SYNC_STATUS_URL', 'VITE_MATERI_SYNC_STATUS_URL'))),
    preflight(fn('calendar-feed')),
    preflight(fn('admin-create-user')),
  ]);

  const c = checks.ok && checks.body && typeof checks.body === 'object' ? checks.body : null;
  const dbRtt = checks.ms;
  const table = (key) => {
    const t = c && c[key];
    if (!t || !t.ok) return { status: 'major_outage', latency_ms: dbRtt, http_code: c ? 'DB ERR' : code(checks) };
    return { status: dbRtt > 1500 ? 'degraded' : 'operational', latency_ms: dbRtt, http_code: '200 OK' };
  };
  const both = (a, r, slowMs) => ({
    status: worst(a.status, httpStatus(r, slowMs)),
    latency_ms: Math.max(a.latency_ms ?? 0, r.ms),
    http_code: a.status !== 'operational' ? a.http_code : code(r),
  });

  const components = {};
  components['web-app-shell'] = { status: httpStatus(app, 2000), latency_ms: app.ms, http_code: code(app) };
  components['course-scroll'] = { ...components['web-app-shell'], note: 'Ships inside the web app bundle' };
  components['supabase-rpc'] = { status: httpStatus(checks, 1500), latency_ms: dbRtt, http_code: code(checks) };

  const bw = c && c.blackwall;
  if (!bw) {
    components['blackwall-guard'] = { status: 'major_outage', latency_ms: dbRtt, http_code: code(checks) };
  } else {
    let status = 'operational';
    let note;
    if (bw.lockdown === 'admins_only') [status, note] = ['major_outage', 'Lockdown: admins only'];
    else if (bw.lockdown === 'read_only') [status, note] = ['partial_outage', 'Lockdown: read only'];
    else if (bw.failsafe) [status, note] = ['degraded', 'Failsafe on: guard paused'];
    else if (bw.heartbeat_age_s == null || bw.heartbeat_age_s > 3600) [status, note] = ['degraded', 'Cron heartbeat late'];
    components['blackwall-guard'] = { status, latency_ms: dbRtt, http_code: status === 'operational' ? '200 OK' : 'MODE', note };
  }

  components['ai-chat-edge'] = { status: httpStatus(ai, 2000), latency_ms: ai.ms, http_code: code(ai) };
  components['materi-sync-edge'] = { status: httpStatus(sync, 2000), latency_ms: sync.ms, http_code: code(sync) };

  const s = c && c.sync;
  if (!s) {
    components['google-drive-upstream'] = { status: 'major_outage', latency_ms: null, http_code: code(checks) };
  } else {
    const ageH = s.last_at ? (Date.now() - Date.parse(s.last_at)) / 3_600_000 : null;
    let status = 'operational';
    let note;
    if (s.last_failed) [status, note] = ['partial_outage', 'Last sync ended with an error'];
    else if (s.unreadable > 0) [status, note] = ['degraded', `${s.unreadable} Drive source(s) unreadable`];
    else if (ageH == null || ageH > 36) [status, note] = ['degraded', 'No finished sync in 36 h'];
    components['google-drive-upstream'] = {
      status, latency_ms: s.last_duration_ms ?? null, http_code: status === 'operational' ? 'SYNC OK' : 'SYNC', note,
    };
  }

  for (const key of ['materials-catalog', 'practice-attempt', 'skills-lab', 'histology-atlas', 'admin-dashboard', 'docs-import']) {
    components[key] = table(key);
  }
  components['virtual-lab-atlas'] = both(table('virtual-lab-atlas'), atlas, 2000);
  components['schedule-calendar'] = both(table('schedule-calendar'), calendar, 2000);
  components['user-manager'] = both(table('user-manager'), userAdmin, 2000);

  let recorded = false;
  const ingestKey = env('STATUS_INGEST_KEY');
  if (ingestKey) {
    const samples = Object.entries(components).map(([component, v]) => ({
      component, status: v.status, latency_ms: v.latency_ms == null ? null : Math.round(v.latency_ms), http_code: v.http_code,
    }));
    const r = await rpc('status_record', { p_key: ingestKey, p_samples: samples });
    recorded = r.ok && r.body === true;
  }

  const summary = await rpc('status_summary', { p_range: range });

  return Response.json(
    {
      checked_at: new Date().toISOString(),
      range,
      recording: Boolean(ingestKey),
      recorded,
      components,
      sync: s ? { last_at: s.last_at, last_duration_ms: s.last_duration_ms, running_since: s.running_since } : null,
      summary: summary.ok ? summary.body : null,
      summary_error: summary.ok ? undefined : code(summary),
    },
    { headers: { 'cache-control': 'public, max-age=0, s-maxage=30, stale-while-revalidate=30' } }
  );
}
