// Server-side liveness check for the PenPro app on Vercel.
// The browser can't probe pendik-app.vercel.app directly (no CORS headers),
// so the status page calls this same-origin function instead.
const DEFAULT_TARGET = 'https://pendik-app.vercel.app/';

export async function GET() {
  const target = process.env.PENPRO_APP_URL || DEFAULT_TARGET;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  const start = Date.now();

  try {
    const res = await fetch(target, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'trochanter-status/1.0 (+uptime probe)' },
    });
    const latencyMs = Date.now() - start;
    return Response.json(
      { ok: res.ok, upstreamStatus: res.status, latencyMs, target, checkedAt: new Date().toISOString() },
      { status: res.ok ? 200 : 503, headers: { 'cache-control': 'no-store' } }
    );
  } catch (err) {
    return Response.json(
      { ok: false, upstreamStatus: null, latencyMs: Date.now() - start, target, error: String(err && err.name || err) },
      { status: 503, headers: { 'cache-control': 'no-store' } }
    );
  } finally {
    clearTimeout(timer);
  }
}
