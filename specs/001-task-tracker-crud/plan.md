# Implementation Plan: Task Tracker CRUD

**Branch**: `001-task-tracker-crud` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

Build the single-user Task Tracker POC from the workbook-aligned specification. The backend
exposes a contract-first `/api/tasks` API and persists Tasks in SQLite (`tasks.db`). A React
18, strict-TypeScript frontend uses Material UI and a generated API client to deliver the
dashboard/list, reusable add/edit form, delete confirmation, task reports, and display settings.
A one-time database migration provides three initial sample tasks.

## Technical Context

**Language/Version**: C# 13 on .NET 10; TypeScript with `strict: true`

**Primary Dependencies**: ASP.NET Core Minimal APIs; EF Core 10 SQLite provider; React 18;
Vite; Material UI (`@mui/material` and Emotion); `openapi-typescript`-generated types with the
`openapi-fetch` typed client

**Storage**: Local SQLite database file named `tasks.db`; schema managed by EF Core migrations

**Testing**: .NET unit and HTTP integration tests with xUnit and `WebApplicationFactory`;
frontend component tests with Vitest and React Testing Library; a focused Playwright flow for
CRUD, dashboard/list, reports, and settings; manual acceptance scenarios in [quickstart.md](./quickstart.md)

**Target Platform**: Local development on Windows; browser-based frontend and local API

**Project Type**: Single-user web application with separate backend and frontend projects

**Performance Goals**: No throughput or service-latency target is specified for this POC.
Users must be able to complete each list, add, edit, or delete operation in under one minute
per SC-002.

**Constraints**: Task is the only domain entity. Reports are derived from saved Tasks, and
date-format/theme preferences are presentation-only. No authentication, roles, functional
notifications, advanced reporting, pagination, or multiple categories. Search and sorting are
client-side. The OpenAPI contract is the API source of truth; frontend API access uses a
generated client. Initial sample data is inserted once when a new database is initialized and
is not restored after deletion. DueDate remains optional.

**Repository Hygiene**: The root `.gitignore` excludes the local `tasks.db`, .NET build output,
`frontend/node_modules/`, and frontend build output.

**Scale/Scope**: One local user, one domain entity, three workbook-defined CRUD screens, two
task-derived utility screens (Reports and Settings), and a small local task list.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitutional requirement | Plan alignment | Gate |
|---|---|---|
| Implementation derives from the approved spec, workbook UI-01/02/03, and approved utility pages | Scope and timeline map to dashboard/list, reusable form, delete confirmation, reports, and settings | PASS |
| Keep Task as the only domain entity | Reports derive from Tasks; display settings do not alter Task data or add entities | PASS |
| OpenAPI is the API source of truth; frontend uses a generated TypeScript client | Checked-in OpenAPI contract is designed before API behavior; generated client is consumed by React | PASS |
| .NET 10/C# 13, Minimal APIs, EF Core, SQLite; React 18, Vite, strict TypeScript, MUI | Technical context uses SQLite (`tasks.db`) per user decision and MUI per workbook | PASS |
| Verify workbook and approved acceptance criteria before completion | Update the repository tracker for the workbook scenarios and approved Reports/Settings scope; execute it at sign-off | PASS |

**Gate result**: PASS. The user-provided workbook's SQL Server reference is overridden by the
explicit SQLite constraint. Its Material UI and screen-design requirements are adopted. The
repository acceptance tracker must be refreshed to cover the approved status, dashboard,
reports, settings, and CRUD criteria.

**Post-design gate**: PASS. The data model and contract preserve a single Task entity,
Pending/In Progress/Completed statuses, optional DueDate, OpenAPI-first workflow, required
SQLite/MUI stack, and acceptance verification.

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
│   ├── features/reports/
│   ├── features/settings/
│   └── pages/
└── tests/
```

**Structure Decision**: Keep the Minimal API, EF Core SQLite persistence, and their tests under
`backend/`; keep the React/MUI app, generated client, task/report/settings UI, and UI tests under
`frontend/`. Reports are calculated from the task collection and exported in the browser as CSV;
preferences are kept as presentation settings. The OpenAPI contract remains under the feature's
`contracts/` directory as the reviewable source of truth. Update the repository acceptance
tracker without modifying the source workbook.

## Implementation Phases (Workbook Working Days: 23, 24, and 28 December 2026)

1. **Day 1 — Scope, Spec Kit, and approved requirements (23 Dec)**: Align the spec and
   acceptance tracker with the workbook and supplied UI references; retain SQLite and adopt
   MUI. Confirm Task/status/date constraints and the OpenAPI contract before implementation.
2. **Day 2 — SQLite persistence and CRUD API (24 Dec)**: Implement the Task model, EF Core
   SQLite context and migration, the three one-time sample records, CRUD endpoints, validation,
   error responses, and backend integration tests. Confirm deleted sample tasks are not
   restored after restart.
3. **Day 3 — MUI screens, integration, and demo (28 Dec)**: Implement the dashboard/list,
   reusable side-by-side add/edit form, delete modal, task reports, and display settings;
   integrate the API; run frontend/API/end-to-end checks; update the acceptance tracker and
   README; review and demonstrate the POC.

The workbook's 25–27 December dates remain non-working days; no implementation tasks are
scheduled for them.

## Complexity Tracking

No constitution violations or additional complexity exceptions are planned.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | No exception to the constitution is required | Not applicable |
