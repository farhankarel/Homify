# Homify Design System

> **Source of truth:** Figma file `2wF8Vy4frHoV19mCqpdf8d`, section `4:7882` ("Section 1"), 41 frames at 390px.
> Audit verified: section accessible via Figma MCP; frame list confirmed (34 screens + 7 crops); file defines **no Figma variables/styles** (`get_variable_defs` returns `{}`), so every token below was read from raw layer properties. Home (`3:2756`) was spot-checked visually against these values.
>
> **Decisions pending (see IMPLEMENTATION_PLAN.md §Open questions):** primary green (`#29A35B` vs `#006B2C`), bottom-nav structure, icon set, language. Until answered, code uses the semantic tokens below so the choice is a one-line change.
>
> Tailwind mapping: expose the CSS variables in §12 via `@theme` in `globals.css`; never hard-code hex in components.

---

## 1. Product & tone

- **What it is:** Homify is a family household organizer. It covers daily activities (chores) per room, gamified stars and XP, home inventory and stock, meal planning, a saved-ideas library, and family membership.
- **Language:** the UI copy mixes **Bahasa Indonesia** (e.g. "Selamat pagi, Nindi!", "Rumah Anda", "Inventaris Rumah", "Harian", "Habis") and **English** (e.g. "Today's Meals", "Inventory", "Family Progress"). See open questions.
- **Feel:** soft and friendly. Cool off-white canvases, white cards with a 16px radius and barely-there shadows, pill buttons and chips everywhere, and pastel "overlay" tints behind icons. Accents are green, peach, mint, teal and lavender.
- **Typeface:** **Plus Jakarta Sans** throughout, in weights 400, 500, 600, 700 and 800.

---

## 2. Color tokens

### 2.1 Neutrals & surfaces
| Token | Hex | Usage |
|---|---|---|
| `surface/canvas` | `#F4F6FA` | Default page background, top bars, stat tiles |
| `surface/canvas-alt` | `#F9F9FF` | Sign-in shell, bottom-nav glass (at 90%: `#F9F9FFE6`), time chips on images |
| `surface/card` | `#FFFFFF` | Cards, list rows, secondary pill buttons |
| `surface/tint` | `#F0F3FF` | Home content panel, image wells, avatar initials, unchecked checkbox, "View Weekly Plan" link button |
| `surface/sunken` | `#EAEDF6` | Secondary/tonal buttons, quantity "−" button, progress tracks, list dividers |
| `surface/body-under` | `#EAEDF6` | Body fill behind the shell (visible outside the 430px column) |

### 2.2 Text
| Token | Hex | Usage |
|---|---|---|
| `text/primary` | `#111C2D` | Headings, titles, labels, chip text |
| `text/secondary` | `#3E4A3D` | Body copy, meta lines, subtitles (green-tinted gray) |
| `text/tertiary` | `#6E7B6C` | Placeholders, divider labels, small meta ("Requested Oct 24") |
| `text/muted` | `#656D7C` | "View all task" link |
| `text/nav-inactive` | `#A0A0A0` | Inactive bottom-nav labels *(fails contrast, see §10)* |
| `text/on-brand` | `#FFFFFF` | Text on filled green, orange and red buttons |
| `text/danger` | `#BA1A1A` | Destructive list item ("Leave Family") |

### 2.3 Brand greens
There are **three greens in active use**. That is the biggest inconsistency in the file (see §11).

| Token | Hex | Usage |
|---|---|---|
| `brand/primary` | `#29A35B` | Main CTAs (Sign In, Let's Get Started, Go Shopping), FAB, active nav label, checked checkbox |
| `brand/primary-strong` | `#006B2C` | Filled buttons in Inventory and Family (Upload Receipt, Invite Member, Accept, "+" stepper), text links ("Forgot Password?", "Sign Up"), positive numbers |
| `brand/accent` | `#00873A` | Selected filter chip, room-progress fill, member-name text, CTA shadow tint |
| `brand/on-accent` | `#F7FFF2` | Text on the `#00873A` chip |
| `brand/accent-10` | `#00873A1A` | Soft green chip and icon circle ("4 Family Members", QR badge) |
| `brand/accent-15` | `#00873A26` | "Family Admin" badge, initials avatar, active nav pill (Family nav) |

### 2.4 Pastel accent families
Each family is a container color plus an on-container text color, in the style of Material 3 tonal palettes.

| Family | Container | Container tints | On-container | Strong | Used for |
|---|---|---|---|---|---|
| **Mint** (success / in stock) | `#7FFC97` | `66` (40%), `80` (50%), `99` (60%), `4D` (30%) | `#005320` | `#006B2C` | "Harian" (daily) chip, "In Stock" badge, room and item icon wells |
| **Peach** (warning / low / XP) | `#FFDBCA` | `80` (50%), `99` (60%) | `#783200` / `#341100` | `#9D4300` | "+30 XP" chip, "Bulanan" chip, "Low Stock", "Menipis", low-stock banner, stars badge, breakfast label |
| **Teal** | `#89F5E7` | `80` (50%), `66` (40%) | `#005049` | `#00685F` | "3 kali seminggu" chip, "Household Helper" badge, dinner label |
| **Periwinkle** | `#E7EEFF` | — | `#3E4A3D` | — | "Mingguan" (weekly) chip, "Adult Member" badge, inventory icon well |
| **Lavender** (brand mark / gamification) | `#F3E8FF` | — | `#E62CFF` (magenta) / `#9333EA` (purple) | — | Logo badge, weekly-target card, profile button, "Explore Library" link, "Child Education" tag |
| **Red** (error / out of stock) | `#FFDAD6` | `99` (60%) | `#93000A` | `#BA1A1A` | "Habis" (empty) badge and row |

Other one-offs: progress fill `#FE9B6C` (orange, on the weekly-target bar), lunch label `#006B2C`, task-card divider `#F8E8DE` / `#EAEAEA`.

### 2.5 Outline
| Token | Value | Usage |
|---|---|---|
| `outline/default` | `#BDCABA` | Reject button border |
| `outline/60` | `#BDCABA99` | Text inputs, social sign-in buttons |
| `outline/50` | `#BDCABA80` | Horizontal dividers |
| `outline/40` | `#BDCABA66` | Invitation code box |
| `outline/brand-15` | `#006B2C26` | Recommended option card border |

---

## 3. Typography

Font: **Plus Jakarta Sans** (Google Fonts), weights 400, 500, 600, 700 and 800.

| Style | Weight | Size / Line | Tracking | Example |
|---|---|---|---|---|
| `display/brand` | 800 | 20 / 28 | −0.5px | "Homify" in the logo pill |
| `display/brand-sm` | 800 | 17 / 25.5 | −0.425px | "Homify" in the app header |
| `heading/h1` | 700 | 20 / 28 | −0.5px | "Selamat pagi, Nindi! 👋", "Rutinitas rumah Anda sudah siap!", "Our Happy Home" |
| `heading/h1-hero` | 800 | 20 / 28 | −0.5px | "Welcome to Homify!" (onboarding hero only) |
| `heading/page` | 700 | 17 / 22 | −0.425px | Centered top-bar titles ("Inventory", "Family") |
| `heading/section-lg` | 600 | 18 / 24 | 0 | "Aktivitas Hari Ini", "Today's Meals", "8 items on cart" |
| `heading/section` | 700 | 17 / 22 | 0 | "Ideas for Your Home & Family" |
| `heading/card` | 700 | 15 / 20 | 0 | "Rumah Anda", "Inventaris Rumah", "Family Progress", "Add Manually" |
| `title/task` | 600 | 16 / 24 | 0 | Task title on the Home quest card |
| `title/row` | 600 | 14 / 20 | 0 | Activity row, inventory item, member name |
| `title/tile` | 700 | 13 / 18 | 0 | Room tile name, settings row, article title (13 / 17.88) |
| `body/md` | 400 | 14 / 20 | 0 | Intro paragraphs |
| `body/sm` | 400 | 12 / 16 | 0 | Greeting subtitle, option descriptions |
| `body/sm-strong` | 600 | 12 / 16 | 0 | Field labels, meta ("1.5L bottle • Pantry"), links |
| `input/text` | 500–600 | 13–14 / normal | 0 | Input values and placeholders |
| `button/lg` | 600–700 | 14 / 20 | 0–0.14px | Full-width CTAs |
| `button/md` | 700 | 13 / 18 | 0 | Card buttons, filter chips (Activity), social buttons |
| `button/sm` | 600 | 11–12 / 14–16 | 0 | "Assign", "Copy Code", "Restock List", Accept/Reject |
| `label/caption` | 600 | 11 / 14 | 0 | Counts ("6 Ruangan"), meta, small chips |
| `label/overline` | 600 | 11 / 14 | 0.55px, UPPERCASE | "TARGET MINGGUAN" |
| `label/nav` | 700 (Home) / 600 (Family) | 11 / 14 | 0.44px | Bottom-nav labels |
| `badge` | 700 | 10 / 12 | 0 | Status and frequency chips, tags, "4 min read" |
| `badge/xp` | 700 | 11 / 14 | 0.44px | "+30 XP", time chips on meal images |
| `stat/value` | 700 | 17 / 22 | 0 | Stat numbers ("54", "89%"); 20 / 28 for "100 / 150" |
| `code` | 700 | 17 / 22 | 0.85px | "HOMIFY123" invitation code |

---

## 4. Spacing, radius, elevation

### 4.1 Spacing
Base scale (px): `2 · 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 24 · 32`

| Context | Value |
|---|---|
| Page side padding | 16 |
| Gap between page sections | 20 (Activity, Inventory, Family), 24 (Home) |
| Card padding | 16 (standard), 14 (list rows), 20 (hero and form cards) |
| Gap inside cards | 12 (standard), 16 (Home meal card) |
| Gap between stacked list rows | 10–12 |
| Chip padding | 8 × 2 (badge), 10 × 2 (frequency chip), 14–16 × 8 (filter chip) |
| Icon-to-text gap | 4–8 |
| Bottom padding under content (clears nav) | 96–128 |

### 4.2 Radius
| Token | Value | Used for |
|---|---|---|
| `radius/xs` | 6px | Checkbox toggle (24×24) |
| `radius/md` | 12px | Inputs, icon wells, stat tiles, inline alert rows, room logo badge in header |
| `radius/lg` | 16px | **All cards and list rows** (the default container radius) |
| `radius/xl` | 20px | Logo icon badge (36px, reads as a circle) |
| `radius/2xl` | 32px | Home content panel (`#F0F3FF` sheet behind Home sections) |
| `radius/full` | 9999px | Buttons, chips, badges, avatars, search input, progress bars, FAB |

### 4.3 Elevation
| Token | Value | Used for |
|---|---|---|
| `shadow/xs` | `0 1px 1px #0000000D` | Shopping card, Go Shopping button, filter chip (Inventory) |
| `shadow/xs-alt` | `0 1px 2px #0000000D` | Meal cards |
| `shadow/sm` | `0 2px 6px #0F172A0A` (drop-shadow) | **Default card and row shadow**, white chips, logo pill |
| `shadow/sm-soft` | `0 2px 12px #0F172A0A` | Hero cards, article cards, search input, progress card |
| `shadow/md` | `0 4px 6px #0F172A14` | Selected chip, Sign In button, floating small buttons |
| `shadow/md-soft` | `0 4px 12px #0F172A14` | Floating pill on images |
| `shadow/lg` | `0 20px 25px -5px #0000001A, 0 8px 10px -6px #0000001A` | FAB |
| `shadow/brand` | `0 8px 12px #00873A38` | Onboarding hero CTA |
| `shadow/nav` | `0 -4px 16px #1E293B0D` | Bottom navigation (upward) |

### 4.4 Blur
- Bottom nav: `backdrop-filter: blur(24px)` over `#F9F9FFE6`.
- Top bar (Inventory, Family): `blur(4px)` over `#F4F6FAF2`.
- Image overlay chips: `blur(4px)` over `#F9F9FFE6` or `#FFFFFFF2`.

---

## 5. Layout & app shell

```
┌──────────────────────────────┐
│ Top App Bar (56–80px)        │  variants below
├──────────────────────────────┤
│                              │
│  Main content                │  px 16, vertical stack, gap 20–24
│  (scrolls)                   │  pb 96–128 to clear nav
│                              │
│                       (＋)   │  FAB, right 16 / bottom 80
├──────────────────────────────┤
│ Bottom Nav (64px, glass)     │
└──────────────────────────────┘
```

### 5.1 Top app bar variants
| Variant | Layout | Where |
|---|---|---|
| **Brand header** | Left: 36px lavender logo badge (radius 12) with "Homify" (17/800, `#2F2F2F`) and a location line (pin icon, 11/500 `#006B2C`, e.g. "Parung Panjang & Serpong"). Right: 40px white bell button and 40px lavender profile button. Background `#FFFFFFCC`, height 64 plus 8px vertical padding. | Home, Activity |
| **Titled** | 40px back button, centered title (`heading/page`), 40px action button (settings). Background `#F4F6FAF2` with 4px blur, padding 12 × 16. | Inventory, Family, Library |
| **Minimal** | Back button only, flat, no border. | Sign-in, family setup |
| **Onboarding** | Back button, "Step N of 9" label and a progress bar. | Household setup flow |
| **Modal** | Close (×) button and title ("New Activity", "Edit Activity"). | Activity editor |

### 5.2 Bottom navigation
There are **two versions in the file**. See open questions.

- **Version A** (Home, Activity, Inventory screens): 4 items, **Home · Activity · Inventory · Library**. Height 64, glass (`#F9F9FFE6`, 24px blur, `shadow/nav`). Each item is at least 48 × 48, with a 22–24px icon stacked over an 11/700 label (tracking 0.44px). Active: `#29A35B` label and filled icon (`boxicons:home-alt-3-filled`). Inactive: `#A0A0A0`. Icons: home-alt-3, check-circle, `cil:fridge`, `uix:kb-article-feedback`.
- **Version B** (Family screen): 4 items, **Home · Tasks · Meals · Family**. White bar with 8px padding. Each item is a 16px-radius pill with 12 × 6 padding. The active item gets a `#00873A26` pill background and `#006B2C` label. Inactive: `#3E4A3D`. Labels are 11/600.

### 5.3 Floating action button
48px tall, `radius/full`, fill `#29A35B` (base layer `#006B2C`), 20px "+" icon, padding 0 × 20, `shadow/lg`, positioned right 16 / bottom 80 (above the nav).

---

## 6. Core components

### 6.1 Buttons
| Variant | Fill / Border | Text | Size | Example |
|---|---|---|---|---|
| **Primary** | `#29A35B` | white 14/600 | h 48–52, full width, `radius/full`, `shadow/md` | Sign In, Let's Get Started |
| **Primary strong** | `#006B2C` | white 13/700 | py 10 × px 16 | Upload Receipt, Invite Member, Accept |
| **Tonal** | `#EAEDF6` | `#111C2D` 13–14/600–700 | py 10–14 | Add Inventory, Edit Family, Lihat Inventaris, Tambah Aktivitas |
| **Tint link** | `#F0F3FF` | `#111C2D` 14/600 | h 44 | View Weekly Plan |
| **Outline** | white, `1px #BDCABA` (or `#BDCABA99`) | `#3E4A3D` / `#111C2D` | py 9–13 | Reject, Google, Apple |
| **Elevated white** | white, `shadow/sm` | `#111C2D` 14/600 | py 14 | Continue as Guest |
| **Warning** | `#9D4300` | white 11/600 | py 8 × px 14 | Restock List |
| **Small chip action** | `#EAEDF6` | `#111C2D` 11/600, with a 15px "+" icon | py 6 × px 12 | Assign |
| **Icon button** | transparent / white / lavender | — | 32, 36, 40 or 44px circle | Back, settings, delete, filter |
| **Stepper** | "−" `#EAEDF6`, "+" `#006B2C` | 13/700 count, 20px wide | 28px circles, gap 6 | Inventory quantity |

Leading icons are 16–18px with a 6–8px gap. Text links are `#006B2C` 12–13/600–700, with "Explore Library" in `#9333EA`.

### 6.2 Inputs
- **Text field:** `#F9F9FF` fill, `1px #BDCABA99` border, radius 12, padding 14 × 17. Leading 20px icon inset 14px (text indent 45px). Optional trailing 32px icon button (show password). Label 12/600 `#111C2D` with a 6px gap. Placeholder 13/500 `#6E7B6C`.
- **Search field:** white, `radius/full`, `shadow/sm-soft`, py 11, pl 40. Leading 20px search icon, placeholder 14/600 `#6E7B6C`. Often paired with a 44px white filter button.
- **Invite code:** 6 separate character inputs (onboarding "Join a household").
- **Code display:** `#F4F6FA` box, `1px #BDCABA66`, radius 12, overline label (10/700) above the value (`code` style), and a white "Copy Code" pill on the right.

### 6.3 Chips, badges & pills
| Type | Spec | Examples |
|---|---|---|
| **Filter chip (selected)** | `#00873A` or `#006B2C` fill, 13/700 `#F7FFF2` (or 11/600 white), 16px icon, px 16 py 8, `shadow/md` | Dapur, All (14) |
| **Filter chip (default)** | white, `shadow/sm`, 13/700 or 11/600 `#3E4A3D`, 16px icon | Ruang Tamu, Kitchen, Bathroom |
| **Frequency chip** | Pastel container + on-color, 10/700, px 10 py 2 | Harian (mint), 3 kali seminggu (teal), Mingguan (periwinkle), Bulanan (peach) |
| **Stock badge** | 10/700, px 8 py 2 | In Stock (`#7FFC9799` / `#005320`), Low Stock and Menipis (`#FFDBCA` / `#783200` or `#341100`), Habis (`#FFDAD6` / `#93000A`) |
| **Role badge** | 10/700, px 8 py 2 | Family Admin (green 15%), Adult Member (periwinkle), Child Member (peach), Household Helper (teal) |
| **XP chip** | `#FFDBCA`, 11/700 `#002109`, h 20 | +30 XP |
| **Summary pill** | white, `shadow/sm`, 8px status dot `#006B2C` with 11/600 text | "18 aktivitas aktif di 4 ruangan" |
| **Overlay time chip** | `#F9F9FFE6`, 4px blur, 11/700 | 06:30 on meal photos |
| **Article tag** | Pastel, 10/700 | Recipes (peach), Child Education (periwinkle with purple text), Cleaning (`#F7FFF2` / `#006B2C`) |

### 6.4 Progress
- **Bar:** `radius/full`. Track `#EAEDF6` (or white on tinted cards). Height **10** for hero and overall bars, **6** for per-row bars. Fills: `#006B2C` (member and overall), `#00873A` (room tiles), `#FE9B6C` (weekly target).
- **Onboarding progress:** "Step N of 9" with a thin bar in the top bar.
- **Stat tile:** `#F4F6FA`, radius 12, padding 12, centered stack: label 11/600 `#3E4A3D`, value 17/700 (`#111C2D` or `#006B2C`), unit 10/700 `#6E7B6C`. Three tiles sit in a row with a 10px gap.

### 6.5 Cards & list rows
All cards are white with **radius 16** and `shadow/sm` unless noted.

| Component | Anatomy |
|---|---|
| **Quest / task card** (Home) | p16, gap 6. Left column 47px wide with a right border `#F8E8DE`: time (12/600) over overlapping 20px initials avatars (`#F0F3FF`, −5px overlap, 1px white ring). Right: title 16/600 (strikethrough when done), a 24px checkbox on the right (radius 6; `#F0F3FF` unchecked, `#29A35B` with a white check when checked), and a meta row with the XP chip and an optional repeat line (14px icon, "Mon–Fri", 12/400 `#6E7B6C`). |
| **Activity row** (Setup) | p14, gap 12. Title 14/600, then frequency chip and time 12/600. Right side: an Assign chip button and a 32px delete icon button (`fluent:delete-16-regular`). |
| **Room tile** | 174px wide (2-column, gap 12), p14. A 32px icon well (radius 12, pastel tint), name 13/700, "4/6 selesai" 11/600, and a 6px progress bar. |
| **Meal card** | 152–176px wide, horizontal scroll, gap 8. A 112px photo with a time chip at top-left 8/8. Body p8: meal label 11/700 colored by meal (Breakfast `#9D4300`, Lunch `#006B2C`, Dinner `#00685F`) and dish name 14/600. Shadow `shadow/xs-alt`. |
| **Inventory item row** | p14. A 44px icon well (mint when in stock, peach when low), name 14/600 with a stock badge (inline or stacked), meta 12/600 "150ml left • Sink", an optional room tag, and the stepper on the right. |
| **Option card** | p16–17, gap 14. A 44px icon well, title 15/700, description 12/400 `#3E4A3D`, and a full-width button below. The recommended card adds `1px #006B2C26` and `shadow/sm-soft`. |
| **Member row** | p14, gap 14. A 48px avatar photo with a pastel ring background, name 14/600 with a role badge, stars (11/600 `#9D4300` with a star icon), "16/17 activities completed" 11/600 with % in green, a 6px bar, and a 20px chevron. |
| **Article card** | 210px wide, horizontal scroll, gap 12, `shadow/sm-soft`. A 96px image, then p12: tag and "4 min read" (10/700), title 13/700. |
| **Alert banner** | Low stock: `#FFDBCA` fill, p14, radius 16. A 36px white icon well (80% white) with a warning icon, title 13/700 `#341100`, subtitle 11/600 `#783200`, and a warning button. |
| **Inline status row** | Radius 12, px 12 py 8. Tinted fill (peach 50% or red 60%) with the item name 12/600 and a badge. |
| **Settings list** | Card with p 18/8/8. Rows p12, radius 12, separated by `1px #EAEDF6` top borders: 20px icon, label 13/700, 18px chevron. Destructive row in `#BA1A1A`. |
| **Gamification card** | `#F3E8FF`, radius 16, p16, `shadow/sm-soft`. Overline "TARGET MINGGUAN", "100 / 150 ⭐" (20/700), a "4/8 Done" pill (`#E62CFF` on lavender), a 10px orange bar, and three member star chips (white, radius 12, name `#00873A` 12/600 with "35 ⭐" 11/600). |
| **Date switcher** | White, radius 16, p8. 36px prev/next circle buttons and a centered "8 October 2024" (14/500) with an 18px dropdown icon. |

### 6.6 Bottom sheets & modals
Used for Schedule & Repeat, Select Related Inventory, Attach Inspiration or Link, Save New Inspiration, and inventory pickers.
- A dimmed scrim over the screen (some screens blur the background screen instead).
- The sheet has a drag handle, a header with title and a close (×) button, a scrollable body, and footer actions.
- Styles weren't read in detail. Copy the card radius (16, or larger on top corners), `surface/card` and `shadow/lg` patterns. **Confirm in Figma.**

### 6.7 Avatars
- **Photo:** 48px (rows) or 96px (family header) circles over a pastel ring color (mint, periwinkle, peach or teal at 30–50%). The family header avatar has a 32px white edit badge at bottom-right with `shadow/md`.
- **Initials:** 20px (task cards, 12/700 `#3E4A3D` on `#F0F3FF`) or 40px (pending invite, 13/700 `#006B2C` on `#00873A26`).

### 6.8 Iconography
A mix of icon sets, at 13–24px: **Boxicons** (`bxs:home-smile`, `boxicons:home-alt-3-filled`), **CoreUI** (`cil:fridge`), **Fluent** (`fluent:delete-16-regular`), **UIX** (`uix:kb-article-feedback`), plus Material-style outline glyphs for most UI icons. Recommendation: standardize on one set (Material Symbols Rounded covers nearly everything) and keep `bxs:home-smile` as the brand mark.

---

## 7. Patterns

- **Section header:** title (15–18px) on the left, and a count or link on the right ("6 Ruangan", "View all task", "3 planned", "Explore Library").
- **Horizontal scrollers:** filter chips (h 36–42), meal cards and article cards. These scroll with `overflow: auto`, start flush at 16px, and bleed to the right edge.
- **Pastel icon wells:** a 32, 36, 40 or 44px square with radius 12, a tinted background (mint, peach, teal, periwinkle or lavender) and a 18–24px icon. Tint encodes status or category.
- **Status color logic:** mint means OK / daily / in stock. Peach means attention / low / XP / monthly. Red means empty or error. Teal means helper / several times a week. Periwinkle means neutral / weekly.
- **Gamification:** stars (⭐, peach-strong `#9D4300` numbers) per member, XP chips per task, a weekly target bar.
- **Empty states:** the Home zero-state ("0 / 0", "-/- Done") and the Meal Plan empty hero card with a non-blocking empty-inventory banner.
- **Sticky footer CTA:** onboarding and review screens pin a primary "Next" or "Continue" button at the bottom.

---

## 8. Motion & interaction (not specified in the file)
Suggested defaults: 150–200ms ease-out for press and selection. Pressed buttons scale to 0.98 and darken about 8%. Bottom sheets slide up over 250ms with the scrim fading in. Checkbox fills with a check draw. Strikethrough the title when a task completes.

---

## 9. Screen inventory

Node ids let you open each frame in Figma (`?node-id=3-XXXX`).

### 9.1 SSO (sign-in)
| Node | Screen | Key content |
|---|---|---|
| `3:3460` | Welcome / onboarding | Logo pill, hero illustration card, bento highlights, "Let's Get Started". See [design.md](./design.md). |
| `3:5006` | Sign in | Email/phone and password fields, Forgot Password, Sign In, "or continue with" Google/Apple, Continue as Guest, Sign Up link |

### 9.2 Group family setup: join or create
| Node | Screen | Key content |
|---|---|---|
| `3:5356` | Join or create household | Two choices: "Join a household" (6-character code) and "Create a household" |
| `3:5306` | Name your household | Name input ("e.g., Keluarga Pratama"), quick-pick chips, helper note |
| `3:5264` | Enter invite code | 6 single-character inputs |
| `3:5459` | Household created / share code | Hero, prominent invite code card, action buttons |
| `3:5406` | Confirmation / join result | Overlay hero, divider, footer action |

### 9.3 Group family setup: household onboarding (Step N of 9)
| Node | Screen | Key content |
|---|---|---|
| `3:3507` | Household size | "How many people live in your home?", radio group (1 Person, 2 Person / Partner, …) |
| `3:3585` | Kids | "Do you have kids?", number of children, child cards; pinned Next |
| `3:3687` | Home areas | "Which areas do you have in your home?", 2-column multi-select grid (Bedroom selected, …); pinned Next |
| `3:5540` | Inventory setup choice | Upload Shopping Receipt (primary visual card) or Select Inventory Manually |
| `3:5604` | Receipt upload / scanning | Upload options, receipt preview with scanning overlay, store and total pill, OCR processing indicator |
| `3:5080` | Manual inventory picker | Search and add custom item, category pills, added-items list; pinned actions |
| `3:5686` | Review detected items | Info banner ("4 items detected…"), editable item rows; pinned Continue |
| `3:5799` | (Crop) detected item card state | — |
| `3:3815` | Setup done | Home setup summary ("6 areas organized", "Fridge & essentials ready"), Done |

### 9.4 Home
| Node | Screen | Key content |
|---|---|---|
| `3:2756` | Home (populated) | Greeting, weekly target and stars card, date switcher, today's activities, Rumah Anda room grid, Today's Meals, inventory summary, shopping reminder, article library, FAB, nav |
| `3:3174` | Home (empty / zero) | Same layout with 0 values |

### 9.5 Set up activity
| Node | Screen | Key content |
|---|---|---|
| `3:5973` | Activity list per room | "Rutinitas rumah Anda sudah siap!", summary pill, room chips, activity rows with Assign and delete, Tambah Aktivitas |
| `3:6182` | (Crop) checklist rows | Unchecked and checked tasks with "+3 ⭐" and Tandai selesai |
| `3:3889` | New activity | Room selector, task details card, date/time, Repeat, related inventory |
| `3:3973` | Edit activity | As above, prefilled (Kitchen, Cooking, Ayam Mentega from My Library) |
| `3:4103`, `3:4182`, `3:4262` | (Crops) task details card states | Activity preset list (Wash dishes, Mop floor, Cook for breakfast…), related inventory with stock state ("Persediaan / Habis"), attached article |
| `3:4085`, `3:4068` | (Crops) chips and related inventory | — |
| `3:4318` | New activity (filled) | Name, date/time and repeat row, related inventory, article link, assignee chips |
| `3:4444` | Schedule & Repeat sheet | Bottom sheet over Add Activity |
| `3:4601` | Select Related Inventory sheet | Bottom sheet |
| `3:4735` | Attach Inspiration or Link sheet | URL paste input |
| `3:4825` | Inventory picker sheet | Over a blurred inventory screen |

### 9.6 Set up inventory
| Node | Screen | Key content |
|---|---|---|
| `3:6343` | Inventory | Search and filter, Upload Receipt (recommended), Add Manually, room filter chips, low-stock banner, item rows with stepper |
| `3:6624` | Add/edit item sheet | Bottom sheet over the inventory screen |

### 9.7 Meal plan
| Node | Screen | Key content |
|---|---|---|
| `3:6241` | Meal plan (empty) | Hero empty-state card, empty-inventory banner, 3 meal plan options, primary and secondary CTAs |

### 9.8 Artikel (library)
| Node | Screen | Key content |
|---|---|---|
| `3:6821` | My Library | "All your family inspirations in one place", segmented tabs (library scope), search, cards, floating CTA |
| `3:6968` | Article / recipe detail | Hero with blur overlays, back/favorite/share/more, "Ayam Mentega", ingredient and step list |
| `3:7101` | Save New Inspiration sheet | Paste link section and form |

### 9.9 Profile / family
| Node | Screen | Key content |
|---|---|---|
| `3:7234` | Family | Family header card, progress overview, member list, invite section, pending invitations, settings list |
| `3:7552` | Member profile | Profile info, stars and stats grid, completion card, 4 stat pills, weekly/monthly bar chart |
| `3:7783` | Invite member | Illustration, invitation code card, invitation link, share via WhatsApp, pending requests |

---

## 10. Accessibility

Contrast ratios below were computed against WCAG 2.1 AA (4.5:1 for normal text).

| Pair | Ratio | Result |
|---|---|---|
| `#111C2D` on `#F4F6FA` | 15.8 | Pass |
| `#3E4A3D` on `#F4F6FA` | 8.6 | Pass |
| White on `#006B2C` | 6.7 | Pass |
| White on `#9D4300` | 6.5 | Pass |
| `#783200` on `#FFDBCA` | 7.2 | Pass |
| `#005320` on `#7FFC97` | 7.2 | Pass |
| `#00873A` on white | 4.6 | Pass (barely) |
| `#F7FFF2` on `#00873A` | 4.5 | Pass (barely) |
| `#6E7B6C` placeholder on `#F9F9FF` | 4.3 | **Fail** (okay for placeholder hint text, not for labels) |
| White on `#29A35B` (primary CTA) | 3.2 | **Fail** for 14px text |
| `#29A35B` "Home" nav label on `#F9F9FF` | 3.1 | **Fail** |
| `#E62CFF` "4/8 Done" on `#F3E8FF` | 2.9 | **Fail** |
| `#A0A0A0` inactive nav on `#F9F9FF` | 2.5 | **Fail** |

Fixes:
1. **Use `#006B2C` for all filled primary buttons** (6.7:1). This also resolves the two-green inconsistency.
2. Change inactive nav labels to `#6E7B6C` or darker.
3. Use `#9333EA` (4.9:1 on tint) instead of `#E62CFF` for text on lavender.
4. Touch targets: the checkbox (24px), stepper (28px), delete (32px) and small chips are under 44px. Pad their hit areas.
5. Strikethrough alone signals "done". Pair it with the checked state and an accessible label.

---

## 11. Inconsistencies to resolve
1. **Primary green:** `#29A35B` on Home, Sign-in and onboarding versus `#006B2C` on Inventory and Family. A third green, `#00873A`, is used for selection and progress. Pick one primary fill and one accent.
2. **Bottom nav:** "Home · Activity · Inventory · Library" (glass) versus "Home · Tasks · Meals · Family" (white with active pill). Pick one IA and one style.
3. **H1 weight:** 700 on most screens versus 800 on the welcome hero. Logo badge radius is 20 in the pill versus 12 in the header.
4. **Language:** Indonesian and English are mixed on the same screen. Decide on a locale strategy (i18n keys).
5. **Near-duplicate neutrals:** `#212121`, `#1B1F1C`, `#2F2F2F` and black appear for text that should be `#111C2D`.
6. **Card shadows:** `drop-shadow` and `box-shadow` are mixed with slightly different blurs (6 vs 12). Standardize on `shadow/sm`.
7. **Sample data:** the inventory summary on Home repeats "Deterjen" four times. Treat it as placeholder.

---

## 12. Suggested CSS tokens

```css
:root {
  /* surfaces */
  --surface-canvas: #F4F6FA;
  --surface-canvas-alt: #F9F9FF;
  --surface-card: #FFFFFF;
  --surface-tint: #F0F3FF;
  --surface-sunken: #EAEDF6;

  /* text */
  --text-primary: #111C2D;
  --text-secondary: #3E4A3D;
  --text-tertiary: #6E7B6C;
  --text-danger: #BA1A1A;

  /* brand */
  --brand-primary: #29A35B;        /* consider replacing with --brand-primary-strong */
  --brand-primary-strong: #006B2C;
  --brand-accent: #00873A;
  --brand-accent-soft: rgba(0, 135, 58, 0.10);

  /* pastel families */
  --mint: #7FFC97;        --on-mint: #005320;
  --peach: #FFDBCA;       --on-peach: #783200;   --peach-strong: #9D4300;
  --teal: #89F5E7;        --on-teal: #005049;
  --periwinkle: #E7EEFF;
  --lavender: #F3E8FF;    --on-lavender: #9333EA; --magenta: #E62CFF;
  --error-container: #FFDAD6; --on-error-container: #93000A;
  --progress-orange: #FE9B6C;

  /* outline */
  --outline: #BDCABA;
  --outline-60: rgba(189, 202, 186, 0.6);

  /* type */
  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;

  /* radius */
  --radius-xs: 6px;  --radius-md: 12px; --radius-lg: 16px;
  --radius-xl: 20px; --radius-2xl: 32px; --radius-full: 9999px;

  /* shadow */
  --shadow-xs: 0 1px 1px rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 2px 6px rgba(15, 23, 42, 0.04);
  --shadow-sm-soft: 0 2px 12px rgba(15, 23, 42, 0.04);
  --shadow-md: 0 4px 6px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  --shadow-nav: 0 -4px 16px rgba(30, 41, 59, 0.05);

  /* spacing */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-3-5: 14px;
  --space-4: 16px; --space-5: 20px; --space-6: 24px; --space-8: 32px;

  /* layout */
  --shell-max: 430px;
  --nav-height: 64px;
}
```

---

## 13. Open questions
1. Which green is the primary button color, `#29A35B` or `#006B2C`?
2. Which bottom-nav structure is final: Activity/Inventory/Library or Tasks/Meals/Family?
3. Is the app Indonesian-first, English-first, or bilingual with a language switch?
4. What are the bottom sheet specs (top radius, max height, handle size)? I didn't read their styles in detail.
5. What are the pressed, disabled and loading states for buttons, chips and the checkbox? None are drawn.
6. Is a dark mode planned?
7. Which icon set should be standard?

---

## 14. Implementation notes & deviations (code vs Figma)
- **Primary green** implemented as `#006B2C` (`bg-brand`) everywhere, incl. FAB and CTAs — Figma's `#29A35B` fails contrast. One-line change in `globals.css` if rejected.
- **Nav**: 5 mobile tabs (Home, Activity, Inventory, Meals, Library) + Family via header avatar; desktop side-nav lists all 6. Inactive label `#6E7B6C` instead of `#A0A0A0` (contrast).
- **Icons**: Lucide (PRD) mapped to nearest Figma glyph.
- **Images**: meal/article photos are gradient placeholders (Figma assets not downloadable in the build sandbox).
- **Layout**: fixed to the Figma 430px column, centered on a `#EAEDF6` backdrop. No desktop/tablet layout by decision (no side-nav, no breakpoints).
- Touch targets: checkbox has a 44px hit area via pseudo-element.
- Tokens live in `src/app/globals.css` (`@theme`); Plus Jakarta Sans via `@fontsource-variable` (self-hosted, no Google Fonts request).
- **Onboarding step counter**: Figma labels are inconsistent ("Step 1 of 10", "2 of 9", "4 of 9", "5 of 9"; step 3 is not drawn). Implemented as a continuous "Step N of 6" (size, kids, areas, inventory, then Done); receipt/manual/review are sub-screens of step 4.
- **Primary button on SSO/setup** is `#006B2C` (Figma `#29A35B`), same token as the rest of the app.
- **Hero illustration / logo glyph**: welcome hero is a gradient placeholder; logo uses Lucide `House` in magenta (Figma uses a house-with-smile glyph).

### Activity setup deviations
- Template/activity names come from the PRD seed (English); Figma list copy (Indonesian) is kept only for chrome and frequency badges (Harian/Mingguan/Bulanan/N kali seminggu; added "Sekali" for one-time).
- Schedule sheet arrows move one week (Figma arrows imply months); time uses hour/minute selects + AM/PM toggle.
- Rows without a specific time hide the time (`has_time`); rows the user edits always get a time.
- Assign opens a sheet (no Figma frame for it); delete asks for confirmation in a sheet.

## Deviations: Save New Inspiration (updated Figma)
- Figma only shows Recipes and Kids Learning. Home & Cleaning uses "Bahan bahan" / "Langkah"; Parenting uses "Yang disiapkan" / "Poin penting" (our wording).
- The "AI Summary & Extract Recipe" toggle is omitted: no AI extraction exists yet.
- Judul/Bahan/Langkah are multi-line textareas (one item per line) instead of single-line inputs.

## Deviations: Meal Plan (Figma 19:26489 empty, 19:27219 populated)
- Figma file was re-created; Meal Plan nodes are now `19:*` (old `3:6241` is gone).
- Kept the 5-tab nav; placeholder tiles replace meal photos; "Saran Pintar" / Smart Match banner and settings gear omitted (no suggestion engine).
- Added (not in Figma): "+ From Library / + Manual" row, "Mark as Cooked" + confirm sheet, "Remove", expandable ingredient list with match states, and the Add Meal sheet (date, meal type, servings).
- Selected day pill and sync button use `brand` (no darker green token).

## Date picker (not in Figma)
- All dates use `src/components/ui/month-grid.tsx` + `date-picker.tsx` (Traveloka/tiket.com style): a one-month grid (Monday first), tap the title to jump month/year, footer "Pilih Tanggal". Used by Home date switcher, Meal Plan (week header and Add Meal), Schedule & Repeat sheet (replaces the week strip) and child date of birth. Native `<input type=date>` is no longer used.

## Sign in / Sign up (Figma exports provided by the user)
- Layout follows the exports: plain logo (no white pill), label-less fields with icon + placeholder, "Forgot Password?" under the password, card, "or continue with" Google/Apple pills, Continue as Guest (sign in only), switch link pinned to the bottom. Sign up adds a name field (stored as profile name) and a title block.
- The primary button stays `brand` (#006B2C); Figma shows a lighter green (#29A35B) that fails contrast for white text (pending design decision).
- Google, Apple and Guest remain disabled on the Supabase project; tapping them explains that.

## Home (Figma export 348px, provided by the user)
- Order: date switcher, "Today Activity" + "View all task", simplified star card ("0 / 200 ★", "-/- Done", bar; per-member stars removed), activity cards (title; time, frequency badge, +N★; Assign pill or avatars + checkbox), Rumah Anda, Today's Meals, Inventaris Rumah card (title + Lihat Inventaris, stock chips), Ideas for You.
- Unassigned activities show the "+ Assign" pill (links to Activity) and no checkbox, so they can't be completed from Home until assigned.
- Not built: the "8 items on cart / Rp 142.500 / Go Shopping" row (needs Grocery with prices) and the time chip on meal photos (meals have no time).

## Activity page tokens (sampled from the Figma Activity frame)
`pill-green #29a35b` (repeat pill text), `pill-peach #f8ece6` + `pill-orange #ff905c` (stars pill), `muted #898e89` (info text), `slate #94a3b8` (swipe edit icon). Avatars use tinted backgrounds (tint / peach / mint / periwinkle). Date switcher uses plain chevrons (no circle). Room chips: active `brand-accent`/`on-accent`, inactive white; 38px high. Filter (room + assignee) lives in a bottom sheet opened from a sliders button.
