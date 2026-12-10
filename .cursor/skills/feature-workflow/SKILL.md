---
name: feature-workflow
description: End-to-end multi-agent workflow for planning, building, reviewing, and testing new features in the Claims Billing app. Use when the user asks to add a new product feature, screen, workflow, or database capability.
---

# Feature Delivery Skill

Use this structured pipeline whenever a new product requirement arrives.

## Phase 1: Discovery Gate
1. Inspect the request against `src/types/`, `src/lib/`, `src/components/`, and `supabase/migrations/`.
2. List any missing product decisions (fields, statuses, permissions, validation, UX states).
3. Ask the user (Product Owner) focused clarifying questions. Do not write feature code until critical ambiguities are resolved.
4. Summarize the confirmed **Acceptance Checklist**.

## Phase 2: Architecture & Pre-Build Challenge
1. Propose:
   - **Database:** New timestamped migration in `supabase/migrations/`, indexes, constraints, and RLS policies; idempotent seed updates in `supabase/seed.sql`.
   - **Data Layer:** Types in `src/types/` and typed Supabase queries in `src/lib/`.
   - **UI:** Components in `src/components/` matching `src/index.css` design tokens, including loading, empty, error, and validation states.
2. Challenge the proposal before coding: check for constraint violations, race conditions, broken existing flows, and missing RLS policies.

## Phase 3: Parallel Build & Test
1. Implement the migration, data layer, and UI components.
2. In parallel, write focused Vitest + React Testing Library tests covering:
   - Happy-path rendering and user interactions
   - Validation and error handling
   - Preservation of existing features (including `Connected to Supabase ✓`)

## Phase 4: Verification & Traceability Report
1. Run:
   - `npm test`
   - `npm run build`
   - `npm run lint`
   - `npx supabase db reset` (if schema/seed changed)
2. Report:
   - What was built mapped to each acceptance criterion
   - Verification results
   - Any assumptions made or follow-up decisions needed
