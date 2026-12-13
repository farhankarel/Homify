# Implementation Plan

Follows PRD §16 / the master instructions; one branch/review per phase; mock data first, Supabase wired per phase.

| Phase | Scope | Figma frames |
|---|---|---|
| 0 | Scaffold Next.js, tokens from DESIGN_SYSTEM, Plus Jakarta Sans, shadcn base, lint/typecheck CI | — |
| 1 Foundation | Shared components (§6), AppShell, bottom nav + desktop side-nav, top-bar variants, FAB, mock data | 3:3460 welcome, 3:5006 sign-in (visual) |
| 2 Home | All Home sections + 4 empty states (PRD 5.3) | 3:2756, 3:3174 |
| 3 Activity Plan | Room templates, new/edit activity, schedule & repeat sheet, assignment, completion + stars (DB-backed, first real Supabase work) | 3:5973, 3:3889, 3:3973, 3:4318, 3:4444, 3:4601, 3:4735, 3:4825 |
| 4 Inventory + Grocery | List, stepper, low-stock banner, add/edit sheet, grocery list + sync, transactions. Receipt OCR/photo deferred | 3:6343, 3:6624 (Grocery has **no frame**) |
| 5 Meal Plan | Calendar, meals, missing ingredients | 3:6241 |
| 6 Article Library | Save link, create content, steps, comments | 3:6821, 3:6968, 3:7101 |
| 7 Family + Auth | Auth, onboarding (join/create + 9 steps), roles/RLS, profile, invite | 3:5356…3:3815, 3:7234, 3:7552, 3:7783 |
| 8 Launch | Tests, responsive QA, security review, Vercel | — |

Recommended order tweak: do **auth + schema/RLS skeleton early (end of Phase 1)** so Phases 3–6 build on real data instead of being rewired later. Needs your OK.

## Gaps / open questions
1. **Primary green**: `#29A35B` (fails contrast 3.2:1) vs `#006B2C`. Recommend `#006B2C` for filled buttons.
2. **Navigation**: Figma has two 4-tab navs (Home/Activity/Inventory/Library vs Home/Tasks/Meals/Family); PRD lists 6 modules. Recommend 5 mobile tabs (Home, Activity, Inventory, Meals, Library) with Family via header avatar, and full 6-item side-nav on desktop.
3. **Language**: UI mixes Indonesian and English. Recommend i18n (`id` default? `en`?) — which is primary?
4. **Icons**: PRD says Lucide; Figma uses mixed sets. Recommend Lucide (map to nearest glyph).
5. **Brand**: PRD says purple+green; Figma is green-led with lavender accents — following Figma.
6. **Missing designs**: Grocery screen, desktop/tablet layouts, auth sign-up/reset, article creation form, loading/error/disabled states, bottom-sheet specs, Home empty states other than zero-state, dark mode.
7. **Star reward**: Figma shows "+3 ⭐" and "+30 XP" chips; PRD says 3 stars. Treat XP as presentation only?
8. Figma node screenshots can't be downloaded in this sandbox (figma.com blocked by proxy); I view them inline via MCP, which is sufficient.
9. Supabase project: need URL/anon key (env) when Phase 3 starts; no secrets in repo.

## Progress (update)
- Done (UI, mock): Phase 0–1 foundation, Home, SSO (3:3460, 3:5006), Group Family Setup (3:5356, 3:5306, 3:5264, 3:5459, 3:5406), onboarding 3:3507, 3:3585, 3:3687, 3:5540, 3:5604, 3:5080, 3:5686, 3:3815.
- Next (blocked on Figma MCP quota): Set up activity (3:5973, 3:3889, 3:3973, 3:4318 + sheets 3:4444/3:4601/3:4735/3:4825), Set up inventory (3:6343, 3:6624), Profile (3:7234, 3:7552, 3:7783).
- Desktop layout dropped from scope (430px only).

## Backend status (Supabase)
- Project `ingemocshpztciqqfvgz`: migrations `0001_init.sql` (18 tables, 56 RLS policies, RPCs `join_household` / `complete_occurrence`, 19 seeded activity templates) and `0002_grants.sql` applied.
- Verified with simulated users (rolled back): household isolation, outsider blocked, owner auto-member, join by code (case-insensitive), stars awarded once (2nd completion = 0), direct star insert blocked, grocery duplicate blocked, non-owner cannot rename household.
- Not yet wired: the app UI still uses mock data/mock login. Next: Supabase Auth in the login form, create/join household via DB, onboarding persistence.
- Migrations are applied manually via the Supabase Management API (no Supabase CLI link yet).

## Auth & household wiring (update)
- Supabase Auth config: email confirmation REQUIRED, Site URL is `http://localhost:3000` (must be changed to the deployed URL + added to Redirect URLs), Google/Apple/anonymous/phone disabled.
- `/auth/callback` exchanges the email-confirmation code for a session. `src/proxy.ts`: signed-out → `/welcome`; signed-in skips `/welcome` and `/login`.
- Migration `0003_onboarding_fields.sql`: household_size, child birth_date/gender/school fields.
- Pending verification: end-to-end browser test with real users (needs test users in the live project).

## Set up activity (done: code complete)
- Migrations 0004 (template default schedule, `activity_inventory_items` + RLS) and 0005 (`activities.has_time`) applied. RLS for the link table verified with a rolled-back simulation (cross-household link blocked).
- Screens: Figma `3:5973` (list), `3:3889`/`3:3973` (New/Edit), sheets `3:4444`, `3:4601`, `3:4735`.
- Pasted links create a `contents` row (title = host) and set `related_content_id`; Library module itself is not built.
- Pending: Home "Today" still mock; no occurrence generation yet.

## Home ↔ routines (done: code complete)
- Migration 0006 `ensure_occurrences(from,to,tz)`: idempotent, DAILY/WEEKLY(BYDAY)/MONTHLY/one-time, member-only, range ≤ 41 days. Occurrence assignee inherits the activity's.
- Home server fetches the current Mon–Sun week; the client loads other days on demand. Completion uses `complete_occurrence` (RLS-safe; children/helpers only for tasks assigned to them).
- Star label shown as "+N Stars" (PRD uses stars; Figma's XP chip kept visually).
- Pending: Home meals/inventory/articles still mock; no UI to set the weekly goal or to reassign a single occurrence.

## Set up inventory + Home fully real (done: code complete)
- Migration 0007: `inventory_items.room_id` (+ rebuilt `inventory_status` view). Figma: `3:6343` list, `3:6624`/`3:4825` Add New Item.
- Deviations: no settings gear / filter button (no function yet); Restock List filters low/out items until Grocery exists; edit/delete item added (tap name); duplicate = same name + location is blocked in the UI.
- Home inventory/meals/articles now query `inventory_items`, `meals`, `contents`; mock data module removed. Grocery row removed from Home (no grocery data/prices exist).

## Profile / Family (done: code complete)
- Figma `3:7234` Family, `3:7552` Member Progress, `3:7783` Invite. Migration 0008.
- Deviations: no photos (initials / home icon), no gear button, no "Change Family Picture", "Manage Permissions" merged into "Manage Family Members & Roles", no Pending Invitations (join by code is immediate; adults can already remove members), history shows due time (not completion time), "On Track" badge at >= 70% (assumption). Joiners default to role adult (owner can change roles). Invitation link = /setup/join?code=CODE (recipient must sign in first, then open the link again).

## Library (done: code complete)
- Figma `3:6821` My Library, `3:6968` Detail, `3:7101` Save New Inspiration (note: `3:6241` is Meal Plan).
- Deviations: no settings gear / filter button; no AI summary, extracted recipe, ingredient checklist or auto-detected title/thumbnail (placeholder tile with platform icon instead); Title is a typed field; "+ Activity" replaces the per-category "+ Meal Plan / + Calendar" chips; bottom actions reduced to "+ Add to Activity"; delete via the ⋮ menu; Home article cards link to the detail page.
- Only owner/adults can save, edit or delete (RLS `can_manage`); all members can read.

## Meal Plan
- Migration 0010: `contents.servings`; `meals.servings/status/cooked_at`; `complete_meal()` (only deduction path). Ingredient snapshot in `meal_ingredients`.
- Next: Grocery screen (purchase flow that confirms received quantity before updating Inventory).
