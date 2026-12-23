# Gala — Supabase schema (source of truth)

This folder is the live schema for the Gala Supabase project. It replaces the
historical chain of 29 incremental migrations in `supabase/migrations/`, which
is kept only as an audit trail.

## How to apply

On a fresh Supabase project, run the files **in order**:

```
01_extensions.sql
02_functions.sql
03_tables.sql
04_policies.sql
05_triggers.sql
06_rpc.sql
07_realtime_and_storage.sql
```

Open the Supabase Dashboard → SQL Editor, paste each file, run it. Or from
the CLI:

```bash
for f in supabase/schema/0*.sql; do
  psql "$DATABASE_URL" -f "$f"
done
```

Every file is idempotent — `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF
EXISTS` before `CREATE POLICY`, `DROP TRIGGER IF EXISTS` before `CREATE
TRIGGER`, `DO $$ … EXCEPTION WHEN duplicate_object THEN NULL $$;` around
`ALTER PUBLICATION`. Re-running a file after a tweak is safe. Tables use
plain `CREATE TABLE` (not `IF NOT EXISTS`) so a fresh install fails loudly
if a name collides — add a new migration-style file for later changes
instead of mutating these.

## The old `supabase/migrations/` folder

Left in place as historical audit only. Do **not** run it on a new project —
use these 7 files. If you need to understand why a given column exists, grep
the migrations folder for its name; most have long headers explaining the
decision.

## Known-fixed bugs in the consolidation

1. **`barkada_members` infinite-recursion RLS.** The policy in
   `003_policies.sql` / `016_barkada_kick.sql` referenced `barkada_members`
   from its own `USING` clause, which recursed on every query against the
   table. Fixed in `02_functions.sql` by introducing
   `public.is_barkada_member(uuid)` (SECURITY DEFINER, bypasses RLS on
   itself) plus `public.is_barkada_owner(uuid)`, and in `04_policies.sql`
   by rewriting the `barkada_members` and `barkadas` policies to use them.

2. **`handle_new_user` trigger missing a profiles row.** The 004 version
   `INSERT`ed without conflict handling, so if the trigger fired twice
   (normal retry, schema replay) the second insert failed and left a signed-
   up user with no `public.profiles` row. Fixed in `05_triggers.sql` with
   `ON CONFLICT (id) DO NOTHING`, plus explicit `SECURITY DEFINER SET
   search_path = ''` and `DROP TRIGGER IF EXISTS … CREATE TRIGGER` so a
   re-run always re-attaches the trigger cleanly.

## Manual Dashboard steps

These can't be scripted (or shouldn't be) and must be done once per
environment:

### Extensions

Database → Extensions:
- `pgcrypto` — on by default on Supabase; `01_extensions.sql` enables it defensively.
- `pg_net` — enable **only if** you want the push triggers in `05_triggers.sql`
  to actually dispatch. Without it the dispatcher no-ops silently.
- `pg_cron` — enable **only if** you want
  `gala_dispatch_payment_reminders()` to run on a schedule (see `06_rpc.sql`
  header for the cron line).

### Database settings (only if push is enabled)

Run in the SQL Editor as the postgres superuser:

```sql
ALTER DATABASE postgres SET gala.send_push_url =
  'https://<project-ref>.functions.supabase.co/send_push';
ALTER DATABASE postgres SET gala.service_role_key =
  '<service-role-jwt>';
```

Then deploy the `supabase/functions/send_push/` edge function.

### Storage buckets

Storage → New bucket (all **private**):

| Bucket         | Used by                     | Suggested max size |
|----------------|-----------------------------|--------------------|
| `trip-docs`    | Phase 5c Docs vault         | 10 MB/file         |
| `trip-media`   | Chat voice notes + photos   | 5 MB/file          |
| `proof-photos` | Settlement verification     | 5 MB/file          |

Add Storage policies (bucket-level, in the Dashboard):

```
SELECT: bucket_id = '<bucket>' AND auth.role() = 'authenticated'
INSERT: bucket_id = '<bucket>' AND auth.role() = 'authenticated'
DELETE: bucket_id = '<bucket>' AND auth.role() = 'authenticated'
```

Row-level visibility of the file *references* (the `file_path` / `media_path`
columns) is gated by the RLS in `04_policies.sql`; clients always fetch via
`createSignedUrl(path, 300)` so a leaked path expires in 5 minutes.

### Auth providers (CLAUDE.md allows email, Google, Facebook)

Authentication → Providers:
- Email — enable; disable "Confirm email" for the dev project if you want
  magic-link flow, keep it on for prod.
- Google OAuth — paste the Google Cloud OAuth client id/secret. Add the
  Supabase callback URL
  `https://<project-ref>.supabase.co/auth/v1/callback` to the Google
  authorized redirect URIs.
- Facebook OAuth — same shape. Facebook App ID/Secret from the Meta
  Developer portal; callback URL as above.

### Redirect URLs

Authentication → URL Configuration → add every hostname the app runs under
(e.g. `http://localhost:9000`, `https://gala.pages.dev`,
`https://gala.yourdomain.ph`). Without this, OAuth returns the user to a
blank error page.

### Hosting env vars (Vercel / Cloudflare Pages)

The app reads these at build time and via `import.meta.env`:

| Variable | Where | Value |
|---|---|---|
| `VITE_SUPABASE_URL` | Vercel → Settings → Environment Variables | Dashboard → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | same | Dashboard → Project Settings → API → `anon` `public` key (or the newer `sb_publishable_…`) |
| `VITE_VAPID_PUBLIC_KEY` | same | `npx web-push generate-vapid-keys` → "Public Key" |

Set them for **Production + Preview + Development** environments. A redeploy
is required after adding or changing env vars — Vercel does NOT hot-reload
them into live deployments.

Server-only secrets go to Supabase Edge Function Secrets (Dashboard →
Project Settings → Edge Functions → Secrets), never to Vercel:

| Secret | Used by |
|---|---|
| `VAPID_PRIVATE_KEY` + `VAPID_SUBJECT` | `send_push` edge function |
| `ORS_API_KEY` | `route_leg` edge function (maps directions) |
| `GEMINI_API_KEY` | `ai_proxy` edge function |

## When to change the schema

Edit these files directly for an evolving dev project. For a prod app that
already has data, the right pattern is: add a new file
`08_<topic>.sql` with the ALTERs, run it on prod, then roll the changes
back into `03_tables.sql` / `04_policies.sql` so a fresh install stays in
one piece. Don't amend history that's already been applied.
