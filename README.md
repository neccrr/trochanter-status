# PenPro System Status (`trochanter-status`)

A production-ready status and telemetry web application combining **GitHub Status** clarity with **Grafana Dark** high-density telemetry, tailored to the [`yeypendik26/penpro-app`](https://github.com/yeypendik26/penpro-app) architecture.

## Monitored Service Groups
1. **Core Platform & Auth** — Web App Shell & Routing (`main.tsx`/`App.tsx`, `AuthContext.tsx`, i18n, Event Themes), Supabase Database & RPC Engine (`supabase.ts`), Blackwall Session Guard API (`api/_blackwall.js` & `blackwall.ts`)
2. **Edge Functions & External Integrations** — `ai-chat`, `materi-sync`, Google Drive Sync Upstream
3. **Student Study & Content** — Materials Catalog (`Materials.tsx`/`materials.ts`), Course Scroll (`CourseScroll.tsx`), Schedule & Calendar Export (`Schedule.tsx`/`calendar.ts`)
4. **Practice & Virtual Labs** — Practice Packs & Attempt Engine (`Practice.tsx`/`attempt.ts`), Virtual Lab & Anatomy Atlas (`VirtualLab.tsx`/`Atlas.tsx`), Skills Lab & Session Checklists (`SkillsLab.tsx`/`SkillsSession.tsx`), Histology Atlas & Marker Editor (`Histology.tsx`/`HistologyEdit.tsx`)
5. **Admin & Pendik Operations** — Admin Dashboard & Sync Trigger (`Admin.tsx`), User Manager RPCs (`UserManager.tsx`), Docs Import Parser & Review Pipeline (`parse.ts`/`review.ts`)

## Where the data comes from

Everything on the page is real. Nothing is simulated.

- **Current status** of each component comes from `api/status.js`, which checks it from the server on every refresh:

  | Component | Check |
  | --- | --- |
  | Web App Shell, Course Scroll | `GET` of the PenPro app (Course Scroll ships inside the app bundle) |
  | Virtual Lab & Anatomy Atlas | `HEAD /atlas/atlas.json` on the app + a read of `atlas_type_progress` |
  | Supabase Database & RPC | round trip of the `status_checks()` RPC |
  | Blackwall Session Guard | Blackwall mode: Lockdown, failsafe, cron heartbeat |
  | ai-chat, materi-sync | CORS preflight (`OPTIONS`) of the Edge Function: no AI call, no sync |
  | Google Drive Sync Upstream | the latest finished Materi sync run (error, unreadable sources, age) |
  | Schedule, User Manager | a table read + preflight of `calendar-feed` / `admin-create-user` |
  | Materials, Practice, Skills Lab, Histology, Admin, Docs Import | one timed read of the table each one depends on |

- **History** (latency charts, 90-day bars, uptime %, incidents) comes from PenPro's database through
  `status_summary()`: the stored probe results, `ai_usage` (AI calls, error rate, answer time), `material_sync_runs`
  (sync duration, failed runs) and Blackwall's `lockdown_on` / `lockdown_off` events. Only aggregates and times are
  returned: no user ids, IPs, names or error text. The SQL lives in penpro-app,
  `supabase/migrations/20261217010000_status_page.sql`.
- Days or buckets without stored data are shown as "no data", never filled in.

Probes run on the server, never in the visitor's browser: PenPro's Blackwall only accepts origins listed in
`BLACKWALL_ORIGINS`, so a browser probe from this site is logged as `bad_origin` and the visitor's IP gets auto-blocked.
A server-side request has no Origin header and passes.

## Quick Start

```bash
npm install
npm run dev
```

`npm run dev` serves only the page. The `/api/status` function needs `vercel dev` (or a deployment) to run.

## Deploying on Vercel

1. Run `supabase/migrations/20261217010000_status_page.sql` from penpro-app in PenPro's SQL Editor.
2. In the same editor, set the ingest key: `select public.status_set_ingest_key('<a random 32+ character key>');`
3. On this Vercel project set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `PENPRO_APP_URL` and `STATUS_INGEST_KEY`
   (same key as step 2). See `.env.example`.
4. The `Record status` GitHub Actions workflow calls `/api/status` every 10 minutes so history keeps filling when nobody
   has the page open. Set the repository variable `STATUS_URL` if the site is not at https://trochanter-status.vercel.app.
