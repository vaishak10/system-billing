# Claims Billing System

A web application built with **Vite + React + TypeScript** and a **local Supabase** backend that replaces manual billing spreadsheets with a structured, auditable insurance claims workflow.

**Live preview:** [https://vaishak10.github.io/system-billing/](https://vaishak10.github.io/system-billing/)

The live preview is a static demo built by GitHub Actions (`.github/workflows/deploy.yml`) with `VITE_DEMO_MODE=true`. It does not connect to Supabase. Claims are seeded with sample data and saved in the browser's `localStorage`, so creates, edits, status changes, and deletes stay on that browser only. To use the real backend, follow the local setup below.

---

## 1. Local Setup

### Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **Docker** (Docker Desktop, OrbStack, or Colima) running locally — no cloud Supabase account is required
- **Available local ports:** `5173` (App), `54321` (Supabase API), `54322` (Postgres), `54323` (Supabase Studio)

### Step-by-Step Setup

1. **Install dependencies**
   ```sh
   npm install
   ```

2. **Start the local Supabase stack**
   ```sh
   npx supabase start
   ```
   The first run downloads the local Docker images and may take a few minutes. When finished, copy the printed **Publishable** key (starts with `sb_publishable_`). You can view it again anytime with `npx supabase status`.

3. **Configure environment variables**
   ```sh
   cp .env.example .env
   ```
   Open `.env` and paste your local key:
   ```env
   VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxx
   ```

4. **Apply database migrations and seed sample data**
   ```sh
   npx supabase db reset
   ```
   This creates the `claims` and `claim_activity` tables, enables Row-Level Security (RLS) policies, and loads sample claims.

5. **Start the development server**
   ```sh
   npm run dev
   ```
   - **App:** `http://localhost:5173` (header should show **Connected to Supabase ✓**)
   - **Supabase Studio:** `http://localhost:54323` (inspect tables, rows, and policies)

### Available Scripts

- `npm run dev` — Start the Vite development server on port `5173`
- `npm test` — Run the Vitest test suite once
- `npm run test:watch` — Run tests in watch mode
- `npm run build` — Type-check with TypeScript and build for production
- `npm run lint` — Lint the codebase with `oxlint`

The steps above are enough to run the billing app. Stitch is only needed when an agent should generate or edit wireframes.

### Optional: Stitch for wireframes

The screens in this app follow the wireframes in the Stitch project **Claims Billing Wireframes**:

[https://stitch.withgoogle.com/projects/13388220041582962984](https://stitch.withgoogle.com/projects/13388220041582962984)

That project is private to the Google account that created it. To let a local agent (Cursor, Claude, or another MCP client) open or change those designs, sign in twice: once as yourself, and once so the local MCP client can act as you. The full command list also lives in [`setup.md`](setup.md).

1. **User login** (opens a browser):
   ```sh
   gcloud auth login
   ```
2. **Application Default Credentials** (lets the MCP server use your identity):
   ```sh
   gcloud auth application-default login
   ```
3. **Select the Google Cloud project, enable Stitch, and grant usage permission.** Replace the project id with your own:
   ```sh
   PROJECT_ID="[YOUR_PROJECT_ID]"
   gcloud config set project "$PROJECT_ID"
   gcloud beta services mcp enable stitch.googleapis.com --project="$PROJECT_ID"

   USER_EMAIL=$(gcloud config get-value account)
   gcloud projects add-iam-policy-binding "$PROJECT_ID" \
     --member="user:$USER_EMAIL" \
     --role="roles/serviceusage.serviceUsageConsumer" \
     --condition=None
   ```
4. **Store the token without replacing the Supabase key.** `.env` already holds `VITE_SUPABASE_ANON_KEY`. Append the Stitch values; do not overwrite the file:
   ```sh
   TOKEN=$(gcloud auth application-default print-access-token)
   printf '\nGOOGLE_CLOUD_PROJECT=%s\nSTITCH_ACCESS_TOKEN=%s\n' "$PROJECT_ID" "$TOKEN" >> .env
   ```
   Point the local MCP client at Stitch with that token. In Cursor this lives in `.cursor/mcp.json`, which is gitignored and must not be committed.

---

## 2. High-Level Design (HLD)

### Problem & Solution

Billing teams often track insurance claims in spreadsheets, which leads to duplicate claim numbers, unclear approval statuses, and no audit trail. This system replaces that spreadsheet with a single-page web app backed by a relational database:

- **Dashboard & Table:** Instant KPI overview (`Total Claims`, `Pending Review`, `Approved & Paid`, `Total Billed`), live search, status filtering, sorting, and pagination.
- **Create & Edit Flows:** A shared modal form with field validation, unique claim-number enforcement, locked identifiers on edit, and safe delete confirmation.
- **Status Workflow & Audit Trail:** A slide-over detail drawer with a visual status stepper (`Draft → Submitted → Under Review → Approved → Paid`, plus `Denied`), one-click status transitions, and an automatic activity timeline.

Those screens were built from the Stitch wireframes: the claims dashboard and table, the shared create/edit claim modal, and the claim detail drawer with its status workflow. Open the source designs here: [Claims Billing Wireframes](https://stitch.withgoogle.com/projects/13388220041582962984).

### System Flow

```mermaid
flowchart LR
  User[Billing Team User] --> UI[React Web App\nDashboard / Modal / Drawer]
  UI --> Proxy[Vite Dev Proxy\n/supabase]
  Proxy --> API[Local Supabase API\nPostgREST + RLS]
  API --> DB[(Local Postgres\nclaims & claim_activity)]
  Studio[Supabase Studio :54323] -. Inspect & Debug .-> DB
```

### How the App Reaches Supabase

In both local and remote/port-forwarded environments, the browser talks to `<app origin>/supabase/...` via `src/lib/supabase.ts`. The Vite dev server (`vite.config.ts`) proxies those requests directly to the local Supabase API at `http://127.0.0.1:54321`, avoiding CORS and localhost-forwarding issues.

### Repository Structure

```text
├── src/
│   ├── App.tsx                       # Main dashboard, filters, state orchestration
│   ├── components/
│   │   ├── KpiCards.tsx              # Summary metrics
│   │   ├── ClaimsTable.tsx           # Paginated claims list
│   │   ├── ClaimFormModal.tsx        # Shared Create / Edit claim modal
│   │   ├── ClaimDetailDrawer.tsx     # Detail view, status stepper & activity history
│   │   └── StatusBadge.tsx           # Color-coded status pills
│   ├── lib/
│   │   ├── supabase.ts               # Supabase client & connection health check
│   │   ├── claims.ts                 # Typed CRUD operations & activity logging
│   │   └── format.ts                 # Currency & date formatting helpers
│   └── types/claim.ts                # Domain types
├── supabase/
│   ├── config.toml                   # Local Supabase configuration
│   ├── migrations/                   # Versioned SQL schema & RLS policies
│   └── seed.sql                      # Reproducible local seed data
├── setup.md                          # Optional Google Cloud / Stitch MCP login
├── AGENTS.md                         # Universal multi-agent operating guide
└── .cursor/
    ├── rules/                        # Always-on agent workflow rules
    └── skills/                       # Reusable feature-delivery skill
```

---

## 3. Multi-Agent Architecture & Future Feature Lifecycle

This repository is designed so new product requirements can be safely taken from an idea to tested, reviewed code using specialized AI agents working both **in sequence (at decision gates)** and **in parallel (during build and verification)**.

### Agent Roles

| Agent Role | Responsibility |
| --- | --- |
| **Lead / Orchestrator** | Coordinates all agents, enforces the discovery gate, tracks progress, and reports completed work, assumptions, and open decisions. |
| **Product / Requirements Agent** | Interviews the product owner to clarify ambiguous requests, captures decisions, and writes an acceptance checklist. |
| **Architecture Agent** | Designs schema changes, Supabase migrations, RLS policies, data-layer contracts, and UI component structure. |
| **Implementation Agent** | Builds the UI components, typed data operations, and migrations strictly from the approved design. |
| **Review Agent** | Independently challenges the architecture *before* coding and audits the finished code *after* coding for edge cases, security, and regressions. |
| **Test Agent** | Writes and runs focused unit/integration tests covering happy paths, validation, and edge cases. |

### How New Product Requirements Flow Into the System

When the product team introduces a new requirement (for example: role-based access, CSV export, attachments, or payer reconciliation), agents follow a gated pipeline:

```mermaid
flowchart TD
  Req[New Product Requirement] --> Disc[1. Discovery Gate\nProduct Agent interviews PO]
  Disc --> Brief[Requirements Brief &\nAcceptance Checklist]
  Brief --> Arch[2. Architecture Proposal\nSchema, RLS, UI Structure]
  Arch --> PreRev[3. Independent Design Review\nChallenge assumptions & edge cases]
  PreRev -->|Approved| Build
  PreRev -->|Changes Needed| Arch

  subgraph Build [4. Parallel Execution]
    Impl[Implementation Agent\nMigrations + Data Layer + UI]
    Tests[Test Agent\nUnit & Integration Tests]
  end

  Build --> Verify[5. Final Review & Quality Gates\nnpm test, npm run build, npm run lint]
  Verify --> Summary[6. Lead Summary\nTraceability, Assumptions & Next-Run Notes]
```

### Key Safeguards for Future Runs

- **Mandatory Discovery Gate:** No code is written until ambiguous requirements (fields, workflows, permissions, edge cases) are clarified with the product owner.
- **Persistent Artifacts:** Decisions, requirements briefs, design proposals, and review notes are stored in the repository so context survives across agent sessions.
- **Parallel Speed with Independent Checks:** Implementation and test authoring can run in parallel once the design is approved, while an independent review verifies requirement-to-code-to-test traceability before completion.
- **Portable Agent Instructions:** Both `AGENTS.md` (for Claude, Codex, and general CLI agents) and `.cursor/rules/` + `.cursor/skills/` (for Cursor) encode this workflow directly in the repository.
