# Agent Operating Guide (`AGENTS.md`)

This repository uses a structured, multi-agent workflow to deliver new product features safely and consistently. Any coding agent (Cursor, Claude, Codex, etc.) working in this repo must follow these rules.

---

## 1. Mandatory Discovery Gate

Before implementing any new product feature or ambiguous change:

1. **Do not guess missing product requirements.** Identify unanswered questions about:
   - Data fields, uniqueness, and formatting (currency, dates)
   - Allowed user actions (create, edit, delete, bulk actions, status transitions)
   - Search, filter, sort, and pagination behavior
   - Roles, permissions, and RLS policies
   - Validation, loading, empty, and error states
2. **Interview the Product Owner** (the user) with focused, concise questions.
3. **Document the agreed scope** as an acceptance checklist before modifying application code.

*(Skip discovery only for purely technical tasks like bug fixes, refactors, or explicit, fully specified instructions.)*

---

## 2. Multi-Agent Roles & Parallel Handoff

Divide non-trivial features across these responsibilities:

1. **Lead / Orchestrator**
   - Enforces the discovery gate and coordinates handoffs.
   - Summarizes completed work, assumptions, and remaining decisions.
2. **Product / Requirements Agent**
   - Gathers requirements from the user and produces an acceptance checklist.
3. **Architecture Agent**
   - Designs Supabase migrations (`supabase/migrations/`), RLS policies, seed updates (`supabase/seed.sql`), TypeScript types (`src/types/`), data operations (`src/lib/`), and React components (`src/components/`).
4. **Independent Review Agent (Pre-Build & Post-Build)**
   - **Pre-Build:** Challenges the architecture for missing edge cases, schema flaws, and security gaps before coding starts.
   - **Post-Build:** Audits the final diff against the acceptance checklist for regressions, security issues, and missing states.
5. **Implementation Agent** *(can run in parallel with Test Agent once interfaces are agreed)*
   - Implements migrations, typed Supabase operations, and responsive UI components following existing repo conventions.
6. **Test Agent** *(can run in parallel with Implementation Agent)*
   - Adds focused Vitest + React Testing Library tests covering core flows, validation, and edge cases.

---

## 3. Repository Conventions

- **Stack:** Vite + React 19 + TypeScript (strict) + local Supabase (`@supabase/supabase-js`) + Vitest + `oxlint`.
- **Supabase Access:** Always use the shared client in `src/lib/supabase.ts` (proxied through `/supabase` in `vite.config.ts`). Preserve the `"Connected to Supabase ✓"` health indicator in the app header.
- **Database Changes:** Put all schema and RLS changes in timestamped SQL migrations under `supabase/migrations/`. Update `supabase/seed.sql` with idempotent sample data (`on conflict ... do nothing`). Never commit `.env` or secrets.
- **UI & Styling:** Follow the neutral light theme (slate borders, white cards, `#2563eb` primary accent) defined in `src/index.css`. Ensure responsive behavior and clear loading, empty, and error states.

---

## 4. Verification Gates (Required Before Completion)

Every feature or change must pass all checks before reporting completion:

```sh
npm test        # Vitest unit & component tests
npm run build   # TypeScript strict check (tsc -b) + Vite production build
npm run lint    # oxlint (0 warnings, 0 errors)
```

If database migrations or seeds changed, also verify locally with:

```sh
npx supabase db reset
```
