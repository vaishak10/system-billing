## Requirements Breakdown

### 1. Discovery

The file is intentionally incomplete:

- No claim fields, statuses, workflows, validation rules, or screen layout are specified.
- The **interviewer is the product owner**.
- The agent must not infer or implement a claims screen from `TASK.md` alone.
- Requirements must be gathered through questions and may evolve during the interaction.

### 2. Agent Setup

The repository should contain a designed multi-agent workflow.

Likely agents:

- **Product/Requirements Agent**
  - Interviews the product owner.
  - Captures decisions, unanswered questions, and acceptance criteria.
  - Produces a requirements artifact or brief.
- **Architecture Agent**
  - Designs the React/Supabase implementation.
  - Defines tables, migrations, fields, relationships, and security policies.
  - Decides whether server-side or browser-side Supabase access is appropriate.
- **Implementation Agent**
  - Builds the UI and data operations.
  - Follows the approved requirements and repository conventions.
- **Review Agent**
  - Checks implementation against requirements.
  - Searches for missed workflows, schema issues, security problems, and regressions.
- **Test Agent**
  - Adds and runs focused tests.
  - Verifies data operations, UI behavior, and required edge cases.

A lead/orchestrator agent should coordinate the agents and prevent work from starting with unresolved requirements.

### 3. Handoff and Verification

The setup should make handoffs explicit:

1. Product owner answers questions.
2. Requirements agent creates an acceptance checklist.
3. Architecture agent proposes a schema and screen structure.
4. Reviewer independently challenges the proposal.
5. Implementation agent applies the approved design.
6. Test and review agents verify behavior and requirements.
7. The lead reports completed work, assumptions, and unresolved decisions.

Include persistent artifacts so context survives across agent runs, for example:

- A requirements brief.
- A design or schema proposal.
- A work checklist.
- A test plan.
- A final review summary.
- A record of decisions and rejected alternatives.

### 4. Supabase Setup

The existing environment already provides:

- Supabase CLI and local database setup.
- A publishable key placeholder in `.env`.
- A Supabase client at `src/lib/supabase.ts`.
- Supabase dashboard access on port `54323`.
- Tests through `npm test`.

The agent setup should cover:

- Starting the local database.
- Creating the environment file.
- Applying migrations.
- Managing seed data for useful testing.
- Keeping credentials out of source control.
- Verifying the app’s Supabase connection.

### 5. Product Questions Needed

The first questions should determine scope, starting with:

- What fields must be displayed and editable?
- What status values exist?
- Can users create, edit, delete, or only view claims?
- What is the primary search/filter workflow?
- Does billing need sorting or pagination?
- Are claim numbers unique?
- Is currency formatting required?
- How should dates and monetary values be stored and displayed?
- Are there permissions or roles?
- Are attachments or audit history required?
- What loading, empty, error, and validation states are expected?
- What should happen after a claim is created or updated?

### 6. Implementation Expectations

The exact deliverable depends on product answers, but likely work includes:

- Supabase migration and claim table.
- Row-level security policy.
- Typed Supabase operations.
- Claims list or table screen.
- Create/edit/detail workflow.
- Search and filtering.
- Loading and error states.
- Focused unit or integration tests.
- Responsive styling.
- Existing connection behavior preserved.

### 7. Improvement for the Next Run

The setup should improve with:

- A mandatory discovery gate before implementation.
- Structured requirements and acceptance-checklist templates.
- Product-owner question scripts.
- Smaller, specialized agents with isolated responsibilities.
- Explicit stop conditions for missing decisions.
- Required independent review before implementation and before completion.
- Reproducible migration, seed, test, and startup scripts.
- A requirement-to-code-to-test traceability checklist.
- A final “assumptions and changes” section so future runs begin accurately.

No implementation should begin until the product owner supplies enough requirements.