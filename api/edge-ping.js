// Server-side liveness check for PenPro's Supabase Edge Functions (ai-chat, material-sync).
// The browser must not call them directly: Blackwall only accepts origins in BLACKWALL_ORIGINS, so a
// probe from this site's origin is logged as bad_origin and gets the visitor's IP auto-blocked.
// A server-to-server request carries no Origin header, which Blackwall lets through. It only sends a
// CORS preflight (OPTIONS), so the function body never runs: no AI call, no sync.
const TARGETS = {
  'ai-chat': ['AI_CHAT_HEALTH_URL', 'VITE_AI_CHAT_HEALTH_URL'],
  'material-sync': ['MATERI_SYNC_STATUS_URL', 'VITE_MATERI_SYNC_STATUS_URL'],
};

const headers = { 'cache-control': 'no-store' };

export async function GET(request) {
  const fn = new URL(request.url).searchParams.get('fn');
  const names = TARGETS[fn];
  if (!names) {
    return Response.json({ ok: false, error: 'unknown fn' }, { status: 400, headers });
  }
  const target = names.map((n) => process.env[n]).find(Boolean);
  if (!target) {
    return Response.json({ ok: false, error: 'not configured', fn }, { status: 404, headers });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  const start = Date.now();

  try {
    const res = await fetch(target, {
      method: 'OPTIONS',
      signal: controller.signal,
      headers: { 'user-agent': 'trochanter-status/1.0 (+uptime probe)' },
    });
    const latencyMs = Date.now() - start;
    return Response.json(
      { ok: res.ok, upstreamStatus: res.status, latencyMs, fn, checkedAt: new Date().toISOString() },
      { status: res.ok ? 200 : 503, headers }
    );
  } catch (err) {
    return Response.json(
      { ok: false, upstreamStatus: null, latencyMs: Date.now() - start, fn, error: String((err && err.name) || err) },
      { status: 503, headers }
    );
  } finally {
    clearTimeout(timer);
  }
}
