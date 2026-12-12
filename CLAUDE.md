# Homify — Claude Code Guide

Family & home management web app. **Fixed to the Figma 430px column — no desktop/tablet layout, no responsive breakpoints.** Stack: Next.js (App Router) · TypeScript (strict) · Tailwind · shadcn/ui · Lucide · Supabase (Postgres/Auth/Storage) · Vercel.

## Sources of truth
- Product: `docs/PRD.md` (do not add major features that conflict with it).
- Visual: Figma file `2wF8Vy4frHoV19mCqpdf8d`, section `4:7882` via Figma MCP. Distilled in `docs/DESIGN_SYSTEM.md` — use that first; open Figma only for the screen being built.
- Architecture: `docs/PROJECT_STRUCTURE.md`, `docs/DATA_MODEL.md`, `docs/IMPLEMENTATION_PLAN.md`.

## Rules
- Reproduce Figma; no redesign, no invented colors/typography. Document any deviation in `docs/DESIGN_SYSTEM.md`.
- Tokens only (CSS variables / Tailwind theme); no raw hex in components.
- Reuse components in `src/components`; feature code in `src/features/<name>`.
- Server components by default; `"use client"` only for interactivity.
- Permissions/household isolation enforced by Postgres RLS, never UI-only. Never expose the service-role key to the browser. Validate input on the server (zod).
- Stars: one award per activity *occurrence* (DB unique constraint). Grocery: no duplicates (partial unique index).
- Never describe mock-data features as backend-connected; label mock data in reports.
- Work module by module (see plan); don't start the next module without approval.
- Before commit: `npm run lint && npm run typecheck && npm run build`. Never commit secrets.
- Branch for this session: `claude/dreamy-einstein-k501eu`. Do not open PRs unless asked.

## Workflow per module
Read PRD section → inspect only that Figma screen → plan (reuse/create/data/states) → implement → verify (visual, responsive, loading/error/empty, tsc, lint) → report (done, files, mock vs real, issues, next).

## Next.js 16 notes
- `AGENTS.md` says read `node_modules/next/dist/docs/` before using Next APIs — this version differs from older training data.
- **Cache Components is on**: `searchParams`/`cookies()`/`new Date()` must be inside `<Suspense>`; call `await connection()` before reading the current time in a server component; don't call `new Date()` (no args) in client components during render.
- Home preview aid (mock only): `/home?state=empty|unassigned|no-inventory|no-meals`.

## Status (mock vs real)
- Real UI, **mock data / no backend**: Home, SSO (login is mock, any valid-looking input continues), household create/join (codes generated locally; any 6-char code joins a demo household), 6-step onboarding (state in memory only), receipt upload (file picked + previewed, extraction is DEMO data), inventory manual picker.
- Not built: Set up activity, Set up inventory (main screens), Profile/Family, Grocery, Meal Plan, Library. Figma MCP hit its Starter-plan call limit before those frames could be viewed.
- **Database is live** (Supabase, migrations in `supabase/migrations/`) with RLS verified, but **no UI is connected to it yet**. New tables need explicit `grant`s (default privileges revoked).
