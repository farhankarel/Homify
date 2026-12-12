# Project Structure

Repo is empty (no commits, no package.json), so this is a greenfield `create-next-app` (App Router, TS, Tailwind, `src/`, ESLint).

```
src/
  app/
    (auth)/login, signup, forgot-password
    (onboarding)/onboarding/[step]        # household create/join + 9-step setup
    (app)/                                 # authenticated shell (nav + FAB)
      home/  activity-plan/  inventory/  grocery/
      meal-plan/  articles/[id]  family/[memberId]
    layout.tsx  globals.css                # tokens + font
  components/
    ui/        # shadcn primitives restyled to Figma tokens (button, input, dialog/sheet, badge, progress)
    shared/    # Chip, StatusBadge, IconWell, Avatar, StatTile, SectionHeader, EmptyState, Stepper, ProgressBar
    layout/    # AppShell, BottomNav, SideNav (desktop), TopBar variants, Fab
  features/<home|activities|inventory|grocery|meal-plan|articles|family|onboarding>/
    components/  actions.ts (server actions)  queries.ts  schemas.ts (zod)  types.ts  mock.ts
  lib/
    supabase/ (client.ts, server.ts, middleware.ts)   utils/ (cn, date, recurrence)
  types/  database.ts (generated)
supabase/migrations/*.sql   supabase/seed.sql   # templates, RLS
docs/
```

Conventions: data access only in `features/*/queries.ts|actions.ts`; components receive typed props; mock data isolated in `mock.ts` behind the same interface as real queries so swapping is local. Path alias `@/*`.

Responsive: mobile = 390–430px column + bottom nav; `md` = tablet; `lg` = persistent left side-nav and multi-column dashboard grid (Figma only drafts mobile; desktop layout is an inference to be approved).
