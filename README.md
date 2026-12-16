# PenPro System Status (`trochanter-status`)

A production-ready status and telemetry web application combining **GitHub Status** clarity with **Grafana Dark** high-density telemetry, tailored to the [`yeypendik26/penpro-app`](https://github.com/yeypendik26/penpro-app) architecture.

## Monitored Service Groups
1. **Core Platform & Auth** — Web App Shell & Routing (`main.tsx`/`App.tsx`, `AuthContext.tsx`, i18n, Event Themes), Supabase Database & RPC Engine (`supabase.ts`), Blackwall Session Guard API (`api/_blackwall.js` & `blackwall.ts`)
2. **Edge Functions & External Integrations** — `ai-chat`, `materi-sync`, Google Drive Sync Upstream
3. **Student Study & Content** — Materials Catalog (`Materials.tsx`/`materials.ts`), Course Scroll (`CourseScroll.tsx`), Schedule & Calendar Export (`Schedule.tsx`/`calendar.ts`)
4. **Practice & Virtual Labs** — Practice Packs & Attempt Engine (`Practice.tsx`/`attempt.ts`), Virtual Lab & Anatomy Atlas (`VirtualLab.tsx`/`Atlas.tsx`), Skills Lab & Session Checklists (`SkillsLab.tsx`/`SkillsSession.tsx`), Histology Atlas & Marker Editor (`Histology.tsx`/`HistologyEdit.tsx`)
5. **Admin & Pendik Operations** — Admin Dashboard & Sync Trigger (`Admin.tsx`), User Manager RPCs (`UserManager.tsx`), Docs Import Parser & Review Pipeline (`parse.ts`/`review.ts`)

## Quick Start

```bash
npm install
npm run dev
```

## Live Probes Configuration

Copy `.env.example` to `.env` and set `VITE_ENABLE_LIVE_PROBES=true` alongside your target endpoints:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `VITE_BLACKWALL_PING_URL`
- `AI_CHAT_HEALTH_URL` / `MATERI_SYNC_STATUS_URL` (server-only, read by `api/edge-ping.js`)

## Deploying on Vercel

The repo deploys as a Vite static site (`vercel.json`) plus two serverless functions, `api/ping.js` and `api/edge-ping.js`.
Browsers can't probe the PenPro app directly because it sends no CORS headers, so the page calls
`/api/ping`, which checks `PENPRO_APP_URL` (default `https://pendik26.vercel.app/`) server-side.

The `ai-chat` and `material-sync` Edge Functions are probed the same way, through
`/api/edge-ping?fn=ai-chat|material-sync`. Never point the browser at them directly: PenPro's
Blackwall only accepts origins listed in `BLACKWALL_ORIGINS`, so a browser probe from this site is
logged as `bad_origin` and the visitor's IP gets auto-blocked. A server-side request has no Origin
header and passes. The probe sends only a CORS preflight (`OPTIONS`), so no AI call or sync runs.

Set these on the Vercel project: `VITE_ENABLE_LIVE_PROBES=true`, `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_BLACKWALL_PING_URL=/api/ping`, `AI_CHAT_HEALTH_URL`,
`MATERI_SYNC_STATUS_URL` and `PENPRO_APP_URL`. The old `VITE_AI_CHAT_HEALTH_URL` and
`VITE_MATERI_SYNC_STATUS_URL` names still work as a fallback for `api/edge-ping.js`. `VITE_*` values
are baked in at build time, so redeploy after changing them.
