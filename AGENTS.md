# GymTrack — Agent Guide

Mobile-first PWA for tracking strength and cardio workouts, basic nutrition and body weight. Multi-user: every person has an account and sees only their own data. Primary use: one hand, on a phone, mid-workout at the gym.

> Status: all phases in `specs/roadmap.md` (0–13) are implemented; pending manual checks live in `specs/qa-pendiente.md`. If code and this file disagree, trust the code and update this file.

## Stack (fixed — do not swap without asking)

- Next.js 16 App Router + TypeScript (strict), React 19
- Supabase: Postgres + Auth (email/password) via `@supabase/ssr`
- Prisma ORM for all app data access (connects to Supabase Postgres)
- Tailwind CSS v4 + shadcn/ui (prefer a shadcn component over custom UI)
- Zod for input validation at Server Actions / route handlers
- Recharts for charts
- Vitest for logic tests (PRs, volume, offline sync); deploy on Vercel
- Tooling: Prettier (format), jscpd (duplicate check)
- PWA: `app/manifest.ts` + service worker; IndexedDB for offline workout logging
- Package manager: **pnpm** (Node version in `.nvmrc`). Never use npm/yarn.

New dependencies beyond this list need user approval.

## Commands

```bash
pnpm dev          # dev server
pnpm build        # production build (also type-checks)
pnpm lint         # eslint
pnpm typecheck    # next typegen + tsc --noEmit (faster than build)
pnpm test         # vitest run (unit tests: *.spec.ts next to the code)
pnpm format       # prettier --write . (format:check to verify)
pnpm dupes        # jscpd duplicate-code check
```

```bash
pnpm db:migrate   # prisma migrate dev (new migration; uses DIRECT_URL + shadow DB)
pnpm db:deploy    # prisma migrate deploy (apply pending migrations)
pnpm db:generate  # prisma generate (also runs on postinstall)
pnpm db:studio    # prisma studio
```

Prisma 7: config in `prisma.config.ts` (CLI uses `DIRECT_URL`), schema in `prisma/schema.prisma`, client generated into `lib/generated/prisma` (gitignored), app client in `lib/data/db.ts` (`DATABASE_URL`, transaction pooler). Migrations must not reference Supabase's `auth` schema (the shadow DB lacks it) and must not create or alter schemas: the `prisma` role cannot, so delete the `CREATE SCHEMA` line `prisma migrate diff` emits.

Exercise catalog: shared rows (`userId` null) are seeded by SQL migrations (`*_seed_exercises`); add catalog exercises with a new migration. Their name uniqueness relies on the partial index `Exercise_catalog_name_key` (`WHERE "userId" IS NULL`), which lives only in SQL: Prisma can't express it and `migrate diff` ignores it.

One active workout per user: the partial unique index `WorkoutSession_active_key` on (`userId`) `WHERE "endedAt" IS NULL` (migration `*_session_exercises`) is also SQL-only; `startSession` relies on it to resolve concurrent starts.

Commits follow Conventional Commits (enforced by commitlint in `.githooks/commit-msg`).

Run verbose work (full build, whole test suite, wide searches) in a subagent and bring back only the result.

## Workflow: spec-driven, one phase at a time

1. `specs/mission.md`, `specs/tech-stack.md`, `specs/roadmap.md` are the source of truth (created by the `sdd-constitution` skill).
2. Each roadmap phase starts with the `feature-spec` skill: branch `phase-N-<name>` + `specs/YYYY-MM-DD-<feature>/` with `requirements.md`, `plan.md`, `validation.md`.
3. Implement only the current phase. Do not build features from later phases "while you're there".
4. A phase is done when everything in its `validation.md` passes; then tick its items in `roadmap.md`.
5. Record every user-visible change (phase, fix) under `[Unreleased]` in `CHANGELOG.md` (Keep a Changelog, Spanish, with the PR number) in the same PR.

## Architecture rules

- **Server first.** Server Components by default; `"use client"` only for interactivity (forms, timers, charts, offline queue).
- **Mutations** go through Server Actions (or route handlers when the service worker/offline sync needs an HTTP endpoint). Validate every input at that boundary.
- **Auth:** read the user on the server with the Supabase server client (`getClaims()`/`getUser()`, never trust `getSession()` on the server). Route protection lives in `proxy.ts` (Next 16 renamed `middleware`), and every protected page/action re-checks the user — the proxy is not the only guard. Clients in `lib/supabase/{client,server,proxy}.ts`; use `requireUser()` from `lib/auth/session.ts` (pages: wrap in `<Protected>`); the `User` row is upserted on login and in `/auth/confirm`. Read the session only through `getCurrentUser()`/`requireUser()` (they `await connection()` before `getClaims()`, which reads the clock) and inside `<Suspense>`; `build` does not catch a missing one, so check the `pnpm dev` log while signed in.
- **Ownership:** every user-owned table has `userId`. Every Prisma query filters by the authenticated user's id; never accept `userId` from the client. Enable Supabase RLS as defense in depth, but do not rely on it for Prisma queries (Prisma connects as a privileged role).
- **Data layer:** keep Prisma calls in a server-only data module (e.g. `lib/data/*`, importing `server-only`), not inside components.
- **Secrets:** `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` are server-only. Only `NEXT_PUBLIC_*` vars may reach the client. Never commit `.env*` files (keep `.env.example` updated).
- **Offline:** set changes (save/delete) always go through the IndexedDB queue in `lib/offline/` (`queue.ts` pure logic with tests, `store.ts` IndexedDB, `sync.ts` flush), one op per client-generated set id, and reach the server through `syncSetsAction`, which upserts/deletes by id so replays never duplicate sets. `components/offline-sync.tsx` (app layout) flushes and shows the offline/pending banner. Only sets work offline; starting, finishing, exercises and cardio need the network.

## UI rules

- Mobile-first; design at ~375px width first.
- Large touch targets (min 44px, prefer 48px+) and primary actions within thumb reach (bottom of screen).
- Dark mode supported everywhere (shadcn theme tokens, no hard-coded colors).
- Logging a set must take the fewest taps possible: prefill from the previous set.
- UI copy in Spanish.

## Domain glossary

- **WorkoutTemplate** — a routine: days of the week + ordered exercises. Can later be shared between users (keep a visibility field ready).
- **WorkoutSession** — one actual workout, started from a template or from scratch. Its exercises (in order, even before they have sets) live in **SessionExercise**, copied from the template on start; at most one session per user is active (`endedAt` null).
- **Set** — one strength set: exercise, weight, reps, optional RPE/RIR, notes.
- **CardioSession** — type, duration, optional distance and calories.
- **PR** — personal record, detected automatically when a set beats the user's previous best for that exercise.
- **WeightLog / NutritionLog** — daily body weight; daily calories + protein (carbs/fat optional).

## Where to look

- Next.js docs for this exact version: `node_modules/next/dist/docs/` (see `app/guides/progressive-web-apps.md`, `app/guides/offline-support.md`, `app/guides/authentication.md`, `app/api-reference/file-conventions/proxy.md`).
- Project skills in `.agents/skills/` (symlinked into `.claude/skills/`): `supabase`, `shadcn-ui`, `recharts`, `service-worker`, `pwa-development`, `nextjs-developer`, `tailwind-design-system`, `sdd-constitution`, `feature-spec`, `improve-harness` (harness fixes after a phase). Load the matching skill before working in its area.
- Path-scoped rules: `.claude/rules/tests.md` ↔ `.cursor/rules/tests.mdc` (test conventions).
- Signed-in browser QA: use the Playwright MCP's persistent profile (already signed in) against `pnpm build && pnpm start`. If it answers "Browser is already in use", ask the user to close the other session; do not use `--isolated` (no session) and do not look for credentials in `.env*`. Move a check to `specs/qa-pendiente.md` only if the user cannot free the browser.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
