# BondedAscent

## Overview

BondedAscent is a full-stack web application designed for dynamic protocol management between paired users, featuring a gamified system with XP tracking, leveling, dares, rewards, punishments, journaling, notifications, and activity logging. It supports two distinct user roles ("sub" and "dom") with role-based interfaces and interactions. The entire app is usable through the Command Center — a central hub integrating all app functionality. The aesthetic is private, dark, adult, and polished: Obsidian Slate surfaces with a restrained, purpose-led semantic spectrum for connection, safety, play, progress, and rewards.

## User Preferences

Preferred communication style: Simple, everyday language.
Visual direction: Aesthetics are a priority. Use sensual imagery or animation where appropriate, and do not let any single color dominate the interface.
Color palette: one unified semantic system shared by every web route and future iPhone app work. Dark Obsidian Slate is the foundation; each accent has a consistent meaning and softly tinted backgrounds (about 10–15%), never arbitrary per-component coloring.
  - **Obsidian** #0B1220: page background; **Carbon** #111827: primary surface; **Raised Slate** #1E293B: raised surface; **Border Slate** #334155: visible boundaries.
  - **Primary text** #F8FAFC; **muted text** #B6C2D2.
  - **Rose** #FB7185: hearts, favorites, love, health, consequences.
  - **Sky** #38BDF8: messaging, communication, information, connection.
  - **Emerald** #34D399: money, billing, completion, success, checkmarks, growth.
  - **Orange** #FB923C: alerts, fire, energy, urgency.
  - **Amber** #FBBF24: streaks and status.
  - **Gold** #FDE047: stars, premium, ideas, achievements, rewards.
  - **Violet** #A78BFA: creative, magic, settings, tools, rituals, play.
  - **Slate** #94A3B8: privacy, security, locks, neutral controls.
  - Use dark action fills when bright accent foreground contrast is insufficient. Never use white labels on bright accents without checking contrast. Keep role changes within the shared palette.
  - CSS variables and semantic tone aliases are defined in `client/src/index.css`; the Clerk auth theme in `client/src/App.tsx` follows the same system.

### Semantic topic and icon map
- Topic normalization is case-insensitive and folds repeated spaces, hyphens, en dashes, em dashes, and underscores. `getSemanticTone` in `client/src/lib/semantic-tone.ts` is the source of truth; unknown topics deliberately fall back to Slate.
- Prebuilt library coverage: all 79 distinct category strings found across the `prebuilt-*.ts` libraries are mapped:
  - **Rose** — Appearance, Attitude, Denial, Devotion, Greeting, Intimacy, Orgasm Control, Pampering, Pleasure, Praise, Seduction, Sexual, Teasing, Worship, Health, Punishment, Affirmation, Prayer.
  - **Sky** — Communication, Freedom, Precision, Quality Time, Social, Verbal, Written.
  - **Emerald** — Acts of Service, Behavior, Domestic, Financial, Foundations, Habit, Maintenance, Obedience, Service, Skill.
  - **Orange** — Dare, Discipline, Edge Play, Exposure, Humiliation, Impact, Impact Play, Interrogation, Physical, Survival.
  - **Amber** — Endurance, Evening, Gamble, Morning, Routine, Sacrifice, Tedious Tasks, Time.
  - **Gold** — Gift, Gifts & Treats, Reward, Rewards, Gratitude.
  - **Violet** — Advanced, Authority, Bondage, Creative, Dress Code, Fantasy, Mental, Mind Games, Mindset, Posture, Power Exchange, Protocol, Psychological, Ritual, Roleplay, Sensory, Transition, Mantra.
  - **Slate** — Captive, Digital, Emotional, Restriction, Silence, Safety Limits, Limits, Safety, Other.
- Additional aliases: `power-exchange` → Power Exchange; `gifts/rewards` → Gifts & Treats; `safety-limit` → Safety Limits; `physical/emotional/sexual/social/digital/financial/time limits` resolve to their base topic. In safety-limit context, Physical, Emotional, Sexual, Social, Digital, Financial, and Time are all Slate regardless of their broader topic tone.
- Visible category labels and category filter chips use `TopicBadge` or `getSemanticTone` with `data-tone`; CSS renders the semantic tint from the shared tone tokens. Unmapped dynamic labels use Slate rather than inheriting an arbitrary red.
- **Icon map:** Rose = heart, heart-pulse, heart-handshake, heart-crack, smile; Sky = message-circle, message-square, messages-square, send, mail, phone, bell, file-text, file-signature, upload; Emerald = check/check-circle/check-square/badge-check, list/list-checks/list-todo/list-ordered, trending-up, wallet, coins, banknote, credit-card, dollar-sign, chart-line/chart-column/chart-pie/bar-chart; Orange = flame, siren, zap, triangle-alert, activity, hand, swords; Amber = clock, timer, calendar, hourglass; Gold = star, award, trophy, crown, gift, sparkles, lightbulb, box, package; Violet = play, gamepad, wand, palette, theater, settings, sliders, wrench/tool, camera, image, home, scroll, pencil, shirt, graduation-cap, ear, book-open; Slate = shield, lock, eye-off, fingerprint, user/users, search, X, navigation chevrons, plus/minus, loaders, terminal, logout, and controls without a stronger semantic meaning. Icon classes override legacy `data-icon-tone="neutral"` only when their symbol has an explicit semantic meaning; neutral/security controls remain Slate.
- **Navigation accents:** Dynamic/home and Stats = Emerald; Journal = Rose; Messages/Whisper/Connection = Sky; Command Center/Command/Punishments = Orange; Playroom/Protocols/Profile & Settings = Violet; Rewards = Gold; Safety/Limits/Privacy = Slate.
- **Contrast basis:** normal topic badges and category filter chips use an opaque 13% semantic-tone mix over Carbon (`#111827`), independent of their card surface; the lowest accent-text ratio is Violet at **5.34:1**. The paper-document badge variant uses Carbon text over the 13% topic tint composited on its paper gradient; its lowest checked ratio is **11.84:1**. Deep action buttons use Primary Text (`#F8FAFC`) over their corresponding action token; the lowest checked ratio is Sky at **4.78:1**. These figures describe the actual token combinations, not accent-on-white estimates.

## System Architecture

### Core Architectural Decisions
- **Command Center First**: All application functionality is accessible through the Command Center, which serves as the primary user interface.
- **Multi-Window Layout**: The Command Center features a CSS grid with 7 category windows (URGENT, DIRECTIVES, SCENES, PARTNER WATCH, CONNECTION, STRUCTURE, JOURNAL), each with varied sizes, specific color-coded borders/glow, and scrollable content areas. Dares in SCENES window. Achievements/stickers in CONNECTION window.
- **Consequence Spirits**: Two animated floating icons on the dashboard — Rose for consequences and Gold for rewards, using the shared semantic palette. Both animate with motion when there is activity (bobbing, floating, blinking, wing/tail movement). Badge count shows active items. Click navigates to punishment/reward views. Component: `client/src/components/consequence-spirits.tsx`.
- **Profile Types**: Each role has two switchable profile types. Dom role → "Master" or "Sub". Sub role → "Sub" or "Mistress". Stored in `users.profileType`, switchable from dashboard profile area. Route: `PATCH /api/profile-type`.
- **Partner Activity Notifications**: Dedicated `partner_activity` notification type with Eyes Wide Shut mask icon, shown in PARTNER WATCH window. Triggers on: task completion, check-in, dare completion, journal entry, ritual completion, reward claim/redeem, punishment status change, confession, live session start.
- **Role-Based Access Control**: Content access and creation are managed through `created_as_role` on content tables, ensuring appropriate data visibility for "sub" and "dom" users. **Exception**: Rewards and punishments are role-neutral — both dom and sub can create, assign, view, complete, and manage them. Reward/punishment data persists across profile type switches (Master↔Sub).
- **Pair-Aware Data Sharing**: Most data endpoints are designed to fetch and display information relevant to both paired users.
- **Gamification Mechanics**: The application incorporates XP, leveling, dares, rewards, punishments, check-ins, streaks, altar cycles, and relics to drive user engagement.
- **BondedAscent Brand System**: The dark adult UI uses Obsidian #0B1220, Carbon #111827, Raised Slate #1E293B, Border Slate #334155, primary text #F8FAFC, and muted text #B6C2D2. Semantic accents are Rose #FB7185, Sky #38BDF8, Emerald #34D399, Orange #FB923C, Amber #FBBF24, Gold #FDE047, Violet #A78BFA, and Slate #94A3B8. This mapping applies to every view; role-specific tinting must not add competing colors.
- **PWA Support**: The application is designed to be installable on home screens via a manifest file.
- **Feature Toggles**: Dom users have the ability to enable or disable specific features for their sub.
- **Ascension Path**: Features are progressively unlocked based on user levels (1, 3, 5, 7, 10, 15), with corresponding UI lock overlays and backend authorization.
- **Tether Engine**: A scheduled system running every 15 minutes for real-time checks including streak warnings, silence detection, ritual reminders, missed ritual accountability, and weekly tribunal generation.
- **Auto-Streak Recording**: Streaks are automatically recorded upon completion of tasks, check-ins, journal entries, and rituals, with partner notifications for streak breaks.

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State/Data Fetching**: TanStack React Query
- **UI Components**: shadcn/ui (new-york style) built on Radix UI and Tailwind CSS v4
- **Styling**: Tailwind CSS, CSS variables for theming, custom fonts (Montserrat, Oswald, Cormorant Garamond)
- **Real-time Interactions**: Server-Sent Events (SSE) for partner-synced features like Live Sessions, Interrogation Mode, Confession Booth, and Whisper Chamber.
- **Key Features**:
    - **Command Center**: Multi-window layout with 7 category panels (URGENT, DIRECTIVES, SCENES, PARTNER WATCH, CONNECTION, STRUCTURE, JOURNAL), expandable feed cards, global search, live activity timeline, sparkline trend charts, bulk actions, level-gated feature locks, and adjustable window sizing/ordering (5 size presets: compact/standard/tall/wide/large, with reorder controls and localStorage persistence). DIRECTIVES window shows only one-off tasks; rituals/standing orders moved to Protocol Scroll. Punishments and rewards are separate Consequence Panels above the CC.
    - **Protocol Scroll**: 3D scroll-styled section above the Command Center showing all daily/weekly/monthly rituals and standing orders organized by frequency, with completion tracking in Emerald, streak indicators in Amber, and Violet ritual/play highlights. Component: `client/src/components/protocol-scroll.tsx`.
    - **Live Session Engine**: Full-screen immersive session mode with Dom control and Sub receiver views, intensity effects, phase management, and safe word support.
    - **Interrogation Mode**: Dom setup, Sub Q&A, and results.
    - **Confession Booth**: Sub typing and Dom review/response.
    - **Aftercare Checklist**: Post-session checklist.
    - **Auto-Dom Simulation**: AI-driven task generation at varying intensities and roles.
    - **Reward/Punishment Chests**: UI for managing rewards and punishments.
    - **Rewards Arsenal**: Carbon-surfaced stockpile using Gold for rewards and Amber for status highlights, with library browser, category filtering, search, and one-click deploy to partner. Component: `client/src/components/reward-arsenal.tsx`.
    - **Sticker Board**: Three-tab corkboard (realistic wood frame, cork texture, pushpin/tape graphics, paper shadows) for Dom notes, achievements, and documents. Doubled in visual size.
    - **Devotion Flames**: Visual streak system with animated flame levels.
    - **Whisper Chamber**: Dark, themed messaging overlay with real-time delivery and special message features.
    - **Daily Altar**: 7-day reward cycle with a "Kneel" button and escalating rewards.
    - **Ascension Path**: Visual progression tree for feature unlocks with level-up animations.
    - **Tribunal**: Cinematic weekly performance review with stats, Dom verdict, and Sub plea.
    - **Scene Scripts**: Step-by-step scene script builder with intensity level, seriousness level, goal, play session binding toggle, pre-built library browser (12 scripts across 8 categories), timeline visualization, and live preview mode with countdown timer.
    - **Roleplay Library**: Full pre-built roleplay scene library (`/roleplay-library`) with 8 detailed scripts across 8 categories (Authority, Fantasy, Domestic, Seduction, Interrogation, Service, Worship, Captive). Each script includes: setting description, Dom/Sub attire, required props, safety notes, and multiple scene beats with exact dialogue for both roles, physical actions, mood descriptions, and timing. Scripts can be deployed into Scene Scripts for tracking. Data: `client/src/lib/prebuilt-roleplay-scripts.ts`. Page: `client/src/pages/roleplay-library.tsx`.
    - **Sensory Feedback**: Web Audio API for synthesized sounds and haptic vibrations for in-app events.

### Backend
- **Framework**: Express 5 with Node.js and TypeScript
- **API Pattern**: RESTful JSON API
- **Authentication**: Replit-managed Clerk Auth with cookie-based web sessions. Existing PostgreSQL user profiles remain the app's source of roles, pairings, and feature data; returning users verify their old username/password once to link their Clerk identity. API key authentication remains available via `Authorization: Bearer ba_xxx` or `X-API-Key: ba_xxx` headers for external agent/bot access.
- **API Key System**: Table `api_keys` with SHA-256 hashed keys, prefix-based lookup, scopes, expiry, and revocation. Routes: `GET/POST /api/api-keys`, `DELETE /api/api-keys/:id`. Middleware in `server/api-key-auth.ts` runs after Clerk profile resolution and before feature API routes.
- **OpenAPI Spec**: Machine-readable API documentation at `GET /api/openapi.json` (OpenAPI 3.1.0) covering all major endpoints with auth schemes. Source: `server/openapi.ts`.
- **CORS**: Enabled for all origins on `/api` routes to support external AI agent access. Configured in `server/index.ts`.
- **Legacy Password Verification**: Node.js `crypto.scrypt` is used only for one-time existing-profile linking and legacy password recovery. Clerk manages passwords for new and linked accounts.
- **Request Validation**: Zod schemas.
- **Pre-Built Libraries**: Extensive pre-built content libraries for quick content creation:
  - `prebuilt-obedience-trials.ts`: 20 obedience trials across 8 categories (Protocol, Service, Discipline, Posture, Verbal, Endurance, Precision, Devotion)
  - `prebuilt-endurance.ts`: 20 endurance challenges across 8 categories (Physical, Mental, Denial, Service, Silence, Exposure, Devotion, Survival)
  - `prebuilt-scene-steps.ts`: 12 step-by-step scene scripts across 8 categories (Bondage, Impact, Sensory, Power Exchange, Worship, Discipline, Edge Play, Roleplay)
  - `prebuilt-training-programs.ts`: 8 training programs (foundations, service, discipline, endurance, mindset, intimacy, obedience, advanced)
  - Also existing: prebuilt-scenes, prebuilt-rituals, prebuilt-rewards, prebuilt-punishments, prebuilt-wagers, prebuilt-standing-orders, prebuilt-sensations, prebuilt-desired-changes, prebuilt-limits, prebuilt-devotions
- **Push Notifications**: `web-push` with VAPID keys.
- **Server-Sent Events**: Real-time partner sync for various features.
- **Unlock Registry**: Feature unlock map linked to user levels.
- **Data Storage**: PostgreSQL with Drizzle ORM.
- **Media Handling**: Local file storage and metadata management.
- **Admin System**: Master admin panel at `/admin` for FuckKingMasterCock (isAdmin=true). Global restriction toggles, maintenance mode, user surveillance, per-user level overrides. Admin sticker library (175 BDSM themed across 11 categories: obedience, discipline, praise, tasks, intimacy, endurance, rituals, attitude, scenes, communication, special) and trinket library (52 across 5 rarity tiers with 3D trophy display, each with unique profile customization effect: border/badge/nameColor/glow). Tables: `adminSettings`, `adminStickers`, `trinkets`, `userTrinkets`. Routes under `/api/admin/*` with `requireAdmin` middleware. Frontend restrictions toggle via `GET /api/restrictions-status` + `useRestrictionsStatus` hook.

## External Dependencies

- **PostgreSQL**: Primary database.
- **Google Fonts**: Montserrat, Oswald, Cormorant Garamond for custom typography.
- **web-push**: For push notification functionality.

## Running on Replit

- **Development server**: The `Start application` workflow runs `npm run dev` on port `5000`.
- **Dependencies**: Run `npm install` after importing the project or changing its dependencies.
- **Database**: The app requires `DATABASE_URL`. On Replit, use the managed development PostgreSQL database. Run `npm run db:push` to apply the Drizzle schema after a fresh database setup or schema change.
- **Clerk Auth**: Clerk keys are provisioned and managed through Replit's Auth pane. Development and production user stores are separate.
- **Push notifications**: Configure `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` if push notifications are needed; they are not required to start the server.