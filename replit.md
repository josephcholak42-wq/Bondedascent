# BondedAscent

## Overview

BondedAscent is a full-stack web application designed for dynamic protocol management between paired users, featuring a gamified system with XP tracking, leveling, dares, rewards, punishments, journaling, notifications, and activity logging. It supports two distinct user roles ("sub" and "dom") with role-based interfaces and interactions. The entire app is usable through the Command Center — a central hub integrating all app functionality. The aesthetic is dark, adult, and polished: Pitch Asphalt and Carbon surfaces, Electric Vermilion action, Hot Coral warmth, Solar Amber status, and Crisp White text.

## User Preferences

Preferred communication style: Simple, everyday language.
Color palette: one unified brand system shared by the website and planned iPhone app. This replaces all former red/gold/bronze/ember/wine accent families. Do not introduce competing accent colors.
  - **Pitch Asphalt**: #09090B (app background)
  - **Carbon**: #141418 (cards and raised surfaces)
  - **Electric Vermilion**: #FF2A3C (active states, controls, touch targets, urgent/action states)
  - **Hot Coral**: #FF6B57 (warm highlights, play, gradient endpoints)
  - **Solar Amber**: #FFB800 (status badges, achievements, streaks, and locked directives)
  - **Crisp White**: #F8F9FA (primary text); use neutral ash/opacity derived from this palette for readable muted copy.
  - Role changes must not introduce a second palette. Use the same brand colors for Dom and Sub.
- Distribute accents by purpose: Vermilion for urgent actions and Command Center emphasis, Coral for Dynamic, Playroom, and communication, Amber for rewards, streaks, metrics, and locked states. Do not flood a screen or the whole app with one accent.
  - CSS variables: --brand-asphalt, --brand-carbon, --brand-vermilion, --brand-coral, --brand-amber, and --brand-white (defined in client/src/index.css).

## System Architecture

### Core Architectural Decisions
- **Command Center First**: All application functionality is accessible through the Command Center, which serves as the primary user interface.
- **Multi-Window Layout**: The Command Center features a CSS grid with 7 category windows (URGENT, DIRECTIVES, SCENES, PARTNER WATCH, CONNECTION, STRUCTURE, JOURNAL), each with varied sizes, specific color-coded borders/glow, and scrollable content areas. Dares in SCENES window. Achievements/stickers in CONNECTION window.
- **Consequence Spirits**: Two animated floating icons on the dashboard — a devil in Electric Vermilion for punishments and an angel in Solar Amber for rewards, using the shared brand palette. Both animate with motion when there is activity (bobbing, floating, blinking, wing/tail movement). Badge count shows active items. Click navigates to punishment/reward views. Component: `client/src/components/consequence-spirits.tsx`.
- **Profile Types**: Each role has two switchable profile types. Dom role → "Master" or "Sub". Sub role → "Sub" or "Mistress". Stored in `users.profileType`, switchable from dashboard profile area. Route: `PATCH /api/profile-type`.
- **Partner Activity Notifications**: Dedicated `partner_activity` notification type with Eyes Wide Shut mask icon, shown in PARTNER WATCH window. Triggers on: task completion, check-in, dare completion, journal entry, ritual completion, reward claim/redeem, punishment status change, confession, live session start.
- **Role-Based Access Control**: Content access and creation are managed through `created_as_role` on content tables, ensuring appropriate data visibility for "sub" and "dom" users. **Exception**: Rewards and punishments are role-neutral — both dom and sub can create, assign, view, complete, and manage them. Reward/punishment data persists across profile type switches (Master↔Sub).
- **Pair-Aware Data Sharing**: Most data endpoints are designed to fetch and display information relevant to both paired users.
- **Gamification Mechanics**: The application incorporates XP, leveling, dares, rewards, punishments, check-ins, streaks, altar cycles, and relics to drive user engagement.
- **BondedAscent Brand System**: The dark adult UI uses Pitch Asphalt (#09090B), Carbon (#141418), Electric Vermilion (#FF2A3C), Hot Coral (#FF6B57), Solar Amber (#FFB800), and Crisp White (#F8F9FA). This exact palette applies to all web views and future iPhone app work; role-specific tinting must not add competing colors.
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
- **Styling**: Tailwind CSS, CSS variables for theming, custom fonts (Montserrat, Playfair Display, Inter)
- **Real-time Interactions**: Server-Sent Events (SSE) for partner-synced features like Live Sessions, Interrogation Mode, Confession Booth, and Whisper Chamber.
- **Key Features**:
    - **Command Center**: Multi-window layout with 7 category panels (URGENT, DIRECTIVES, SCENES, PARTNER WATCH, CONNECTION, STRUCTURE, JOURNAL), expandable feed cards, global search, live activity timeline, sparkline trend charts, bulk actions, level-gated feature locks, and adjustable window sizing/ordering (5 size presets: compact/standard/tall/wide/large, with reorder controls and localStorage persistence). DIRECTIVES window shows only one-off tasks; rituals/standing orders moved to Protocol Scroll. Punishments and rewards are separate Consequence Panels above the CC.
    - **Protocol Scroll**: 3D scroll-styled section above the Command Center showing all daily/weekly/monthly rituals and standing orders organized by frequency, with completion tracking, streak indicators, and the shared vermilion/coral/amber palette. Component: `client/src/components/protocol-scroll.tsx`.
    - **Live Session Engine**: Full-screen immersive session mode with Dom control and Sub receiver views, intensity effects, phase management, and safe word support.
    - **Interrogation Mode**: Dom setup, Sub Q&A, and results.
    - **Confession Booth**: Sub typing and Dom review/response.
    - **Aftercare Checklist**: Post-session checklist.
    - **Auto-Dom Simulation**: AI-driven task generation at varying intensities and roles.
    - **Reward/Punishment Chests**: UI for managing rewards and punishments.
    - **Rewards Arsenal**: Carbon-surfaced stockpile using Solar Amber for reward/status highlights, with library browser, category filtering, search, and one-click deploy to partner. Component: `client/src/components/reward-arsenal.tsx`.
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
- **Google Fonts**: Montserrat, Playfair Display, Inter for custom typography.
- **web-push**: For push notification functionality.

## Running on Replit

- **Development server**: The `Start application` workflow runs `npm run dev` on port `5000`.
- **Dependencies**: Run `npm install` after importing the project or changing its dependencies.
- **Database**: The app requires `DATABASE_URL`. On Replit, use the managed development PostgreSQL database. Run `npm run db:push` to apply the Drizzle schema after a fresh database setup or schema change.
- **Clerk Auth**: Clerk keys are provisioned and managed through Replit's Auth pane. Development and production user stores are separate.
- **Push notifications**: Configure `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` if push notifications are needed; they are not required to start the server.