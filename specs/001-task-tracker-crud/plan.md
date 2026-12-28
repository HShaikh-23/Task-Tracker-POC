# Implementation Plan: Task Tracker CRUD

**Branch**: `001-task-tracker-crud` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Build the single-user Task Tracker POC from the approved CRUD specification. The backend
exposes a contract-first `/api/tasks` API and persists Tasks in SQLite (`tasks.db`). A React
18 frontend uses a generated strict-TypeScript client to deliver the list, add/edit form, and
delete-confirmation flows. A one-time database migration provides three initial sample tasks.

## Technical Context

**Language/Version**: C# 13 on .NET 10; TypeScript with `strict: true`

**Primary Dependencies**: ASP.NET Core Minimal APIs; EF Core 10 SQLite provider; React 18;
Vite; Tailwind CSS; `openapi-typescript`-generated types with the `openapi-fetch` typed client

**Storage**: Local SQLite database file named `tasks.db`; schema managed by EF Core migrations

**Testing**: .NET unit and HTTP integration tests with xUnit and `WebApplicationFactory`;
frontend component tests with Vitest and React Testing Library; a focused Playwright CRUD flow
and manual acceptance scenarios in [quickstart.md](./quickstart.md)

**Target Platform**: Local development on Windows; browser-based frontend and local API

**Project Type**: Single-user web application with separate backend and frontend projects

**Performance Goals**: No throughput or service-latency target is specified for this POC.
Users must be able to complete each list, add, edit, or delete operation in under one minute
per SC-002.

**Constraints**: One Task entity; no authentication, roles, notifications, search, filtering,
sorting, pagination, or multiple categories. The OpenAPI contract is the API source of truth;
frontend API access uses a generated client. Initial sample data is inserted once when a new
database is initialized and is not restored after deletion.

**Scale/Scope**: One local user, one entity, three screens, and a small local task list.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitutional requirement | Plan alignment | Gate |
|---|---|---|
| Implementation derives from the approved CRUD spec and UI-01/02/03 | Scope and day plan map to the approved Task CRUD journeys and screens | PASS |
| Keep the POC limited to Task | Only Task data and its CRUD workflows are planned | PASS |
| OpenAPI is the API source of truth; frontend uses a generated TypeScript client | Checked-in OpenAPI contract is designed before API behavior; generated client is consumed by React | PASS |
| .NET 10/C# 13, Minimal APIs, EF Core, SQLite; React 18, Vite, Tailwind | Technical context uses the prescribed stack and `tasks.db` | PASS |
| Verify Excel-tracker acceptance criteria before completion | Create or map `docs/acceptance/task-tracker-acceptance.xlsx` from the spec scenarios before implementation; execute it at sign-off | PASS |

**Gate result**: PASS. The Excel tracker is not present in the repository, so Day 1 creates it
from the approved Given-When-Then scenarios unless an existing project workbook is supplied.
No constitutional deviations or complexity exceptions are required.

**Post-design gate**: PASS. The data model and contract preserve the Task-only scope,
OpenAPI-first workflow, generated typed client, required stack, and acceptance verification.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-tracker-crud/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── tasks.md              # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── TaskTracker.Api/
│   ├── Endpoints/
│   ├── Data/
│   ├── Models/
│   └── Migrations/
└── TaskTracker.Api.Tests/
frontend/
├── src/
│   ├── api/generated/
│   ├── components/
│   ├── features/tasks/
│   └── pages/
└── tests/
```

**Structure Decision**: The repository currently contains project documentation only, so
create a small two-project web application layout. Keep the Minimal API, EF Core persistence,
and their tests under `backend/`; keep the React app, generated client, and UI tests under
`frontend/`. The OpenAPI contract remains under the feature's `contracts/` directory as the
reviewable source of truth. The repository has no Excel acceptance workbook; create or map
`docs/acceptance/task-tracker-acceptance.xlsx` from the approved scenarios before implementation.

## Implementation Phases (Day 1–6)

1. **Day 1 — Acceptance tracker, contract, and project scaffold**: Create or map
   `docs/acceptance/task-tracker-acceptance.xlsx` from the approved Given-When-Then scenarios
   because no workbook is present in the repository. Confirm the Task schema and CRUD routes in
   `contracts/openapi.yaml` before implementing API behavior. Create .NET 10 and Vite/React 18
   project scaffolds, strict TypeScript configuration, Tailwind setup, and typed client
   generation from the OpenAPI document.
2. **Day 2 — Persistence and initial data**: Add the Task model, EF Core SQLite configuration,
   schema migration, and exactly three sample records in the initial migration. Verify that
   applying migrations to a fresh database inserts samples once and a file-backed restart
   after deleting all tasks does not restore them.
3. **Day 3 — CRUD API**: Implement list/read/create/update/delete Minimal API routes, DTO
   validation, consistent Problem Details errors, and backend unit/integration tests for
   malformed requests and missing resources.
4. **Day 4 — Task list UI**: Generate and consume the TypeScript client; implement UI-01 with
   task title, status, due date, empty, loading, and error states. Handle failed requests and
   stale list responses without displaying unsuccessful changes as saved.
5. **Day 5 — Form and deletion UI**: Implement UI-02 add/edit validation and cancellation,
   Open as the new-task default, and UI-03 delete confirmation/cancellation.
6. **Day 6 — End-to-end verification**: Run backend/frontend tests and builds, exercise the
   Playwright create/edit/reload/delete flow and every criterion in the Excel tracker using
   [quickstart.md](./quickstart.md), verify sample tasks are not restored after deletion, and
   resolve any contract/UI mismatches.

## Complexity Tracking

No constitution violations or additional complexity exceptions are planned.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | No exception to the constitution is required | Not applicable |
