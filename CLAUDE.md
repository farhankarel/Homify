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

## Status (mock vs real)
- **Wired to Supabase (code complete, not yet verified end-to-end against the live project):** email sign-in/sign-up/reset (`src/lib/supabase`, `src/proxy.ts` gates routes), create household (DB issues invite code, trigger adds owner), join by code (`join_household` RPC), onboarding persistence on "Go to My Homify" (household size, rooms, child members, manually picked inventory), Home greeting/household name.
- **Still mock / not available:** receipt extraction (onboarding uses DEMO items, not persisted; the Inventory "Upload Receipt" button says it's unavailable), Google/Apple/Guest sign-in (not enabled in Supabase Auth; UI says so).
- **Set up activity (code complete, build-verified; UI checked against Figma with mock props, not yet exercised against the live DB):** routine list per room (`/activity-plan`), New/Edit Activity (`/activity-plan/new`, `/activity-plan/[id]`), Schedule & Repeat / Related Inventory / Attach Link sheets, assign, delete. Onboarding seeds a routine per room from `activity_templates`; empty state offers to load it. Hide = soft delete (`is_active=false`) so stars history survives. UI copy is in Bahasa Indonesia; migration 0011 translated the 19 templates and added Dining Room (4), Kids Room (6) and Garage (5) templates (Storage Room / Other still have none).
- **Home ↔ routines (code complete; SQL logic verified with a rolled-back simulation, UI not exercised against the live DB):** `ensure_occurrences()` (migration 0006) materialises dated occurrences from recurrence rules; Home shows the real week/day, completes via `complete_occurrence` (one star award per occurrence, no undo), weekly stars per member, room progress. Days are Jakarta calendar days. Weekly goal defaults to 50 stars when no `weekly_goals` row exists (no UI to set it yet).
- **Inventory (code complete, UI checked with mock props, not yet exercised against the live DB):** `/inventory` list with room/search filters, low-stock banner ("Restock List" currently filters to low/out items because Grocery isn't built), quantity stepper with `inventory_transactions` log, Add/Edit Item sheet (room tag via migration 0007). **All Home sections now read real data**; Meals/Library/grocery-less sections show empty states until those modules exist.
- **Profile / Family (code complete; SQL verified with a rolled-back simulation, UI checked with mock props, not exercised against the live DB):** `/family` (household progress, member list, invite card, settings), `/family/[id]` (member progress, weekly/monthly chart, history), `/family/invite` (code, link, WhatsApp, regenerate). Migration 0008 (regenerate_invite_code, completions keep history when a member is removed). Pending-invitation approval is NOT built (joining is immediate by code); no family picture upload.
- **Library (code complete; UI checked with mock props, not exercised against the live DB):** `/articles` (category tiles as filters, search, recently saved, Save New Inspiration sheet) and `/articles/[id]` (detail, personal notes, delete). Uses the existing `contents` table (no migration). **Not available:** AI summary / recipe extraction, auto title/thumbnail from links (needs a backend service; user types the title, platform is detected from the URL host), heart/favourite, "+ Grocery List" and "+ Add to Meal Plan" (modules not built; "+ Activity" opens New Activity with the item attached).
- **Library recipe update (code complete; UI checked with mock props, not exercised against the live DB):** Save sheet follows the updated Figma (Category first, link preview card, Judul / Bahan bahan / Langkah per category). Title is auto-detected by `/api/link-title` (oEmbed for YouTube/TikTok, og:title otherwise; best effort, never blocks saving). Ingredients and steps are typed one per line (migration 0009 `content_ingredients`, steps in `content_steps`) and shown on the detail page. **Not available:** auto-extraction of ingredients/steps (needs an LLM key), ingredient master / Inventory mapping, Add to Meal Plan, Grocery, editing ingredients after saving.
- **Meal Plan (code complete; SQL `complete_meal` verified with a rolled-back simulation, UI checked with mock props, not exercised against the live DB):** `/meal-plan` (week + day picker, empty state, meal cards, per-meal and weekly "Add Missing to Grocery", Replace/Remove, Mark as Cooked). Add from Library recipes (also via "+ Add to Meal Plan" on a Recipes detail) or manually, with date, meal type and servings; ingredient quantities are scaled by servings/recipe base servings (`contents.servings`, new optional "Porsi" field). Availability is computed on read (available / insufficient / missing / needs confirmation; only exact-name or user-confirmed mappings count, partial matches ask first; confirmed mappings are reused). Saving or editing a meal never touches Inventory; only `complete_meal` (migration 0010) deducts stock and logs `inventory_transactions`. Grocery sync inserts `grocery_items` (source `meal`) without duplicates, but **there is no Grocery screen yet**, so synced items can't be viewed or marked purchased. **Not built:** "Saran Pintar dari Kulkas" suggestions, settings gear, meal photos/time, ingredient master with synonyms, extracted recipe checklist / "+ Grocery List" on Library detail.
- Not built: Grocery screen.
- **Database is live** (Supabase, migrations 0001–0008 in `supabase/migrations/`) with RLS verified via simulated users. New tables need explicit `grant`s (default privileges revoked).
