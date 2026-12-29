---
description: "Ordered implementation checklist for Task Tracker CRUD"
---

# Tasks: Task Tracker CRUD

**Input**: Design documents from `specs/001-task-tracker-crud/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`, and `quickstart.md`

**Tests**: Test-first tasks are included because the requested workflow requires end-to-end verification against the Excel acceptance criteria and the implementation plan specifies API, component, and browser tests.

**Organization**: Setup and shared API foundation precede independently testable user stories. Final application composition and acceptance verification follow the dashboard/list, form, delete, reports, and settings increments.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel with other ready tasks in different files
- **[Story]**: User story label from `spec.md` (US1, US2, US3)
- Each task description names the exact project or documentation path it changes

## Phase 1: Solution Setup, Domain, and EF Core with SQLite

**Purpose**: Align the project scaffold and acceptance tracker with the workbook while keeping SQLite.

- [X] T001 [P] Update `docs/acceptance/task-tracker-acceptance.xlsx` to map every Given-When-Then scenario and success criterion in `specs/001-task-tracker-crud/spec.md`, including SC-001's 19-of-20 task-creation test, SC-005's separate 9-of-10 navigation test, UI-02 search/sorting, and the workbook screens and approved reports/settings behavior; do not modify the source workbook.
- [X] T002 [P] Create the .NET 10 solution and Minimal API project in `backend/TaskTracker.sln`, `backend/TaskTracker.Api/TaskTracker.Api.csproj`, and `backend/TaskTracker.Api/Program.cs`.
- [ ] T003 [P] Align the React 18, Vite, strict-TypeScript frontend scaffold with the workbook's Material UI requirement by adding `@mui/material`, `@mui/icons-material`, `@emotion/react`, and `@emotion/styled`, removing Tailwind setup, and retaining the existing test tooling in `frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/main.tsx`, and `frontend/src/index.css`.
- [X] T004 [P] Add root ignore rules for `backend/TaskTracker.Api/tasks.db`, .NET build output, `frontend/node_modules/`, and frontend build output in `.gitignore`.
- [X] T005 [P] Create the xUnit and `WebApplicationFactory` test project, reference `backend/TaskTracker.Api/TaskTracker.Api.csproj`, expose the API entry point for the test host, and add it to the solution in `backend/TaskTracker.Api.Tests/TaskTracker.Api.Tests.csproj`, `backend/TaskTracker.Api/Program.cs`, and `backend/TaskTracker.sln`.
- [ ] T006 [P] After T003, verify Vitest, React Testing Library, Playwright, and their npm scripts remain configured and runnable; make any needed corrections in `frontend/package.json`, `frontend/vitest.config.ts`, and `frontend/playwright.config.ts`.
- [ ] T007 [P] Implement the Task entity, Pending/InProgress/Completed status enum, and EF Core context in `backend/TaskTracker.Api/Models/TaskEntity.cs`, `backend/TaskTracker.Api/Models/TaskStatus.cs`, and `backend/TaskTracker.Api/Data/TaskDbContext.cs`, using the canonical definitions in `specs/001-task-tracker-crud/data-model.md` for `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate`.
- [ ] T008 [P] Write the file-backed migration/restart test in `backend/TaskTracker.Api.Tests/TaskSeedMigrationTests.cs`, then run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskSeedMigrationTests` and confirm it fails before migration-managed sample data exists.
- [ ] T009 [P] Create the initial SQLite migration with fixed three-row sample seed and configure the file-backed `tasks.db` connection, migration startup, and development-only Vite CORS in `backend/TaskTracker.Api/Migrations/`, `backend/TaskTracker.Api/Data/TaskDbContext.cs`, `backend/TaskTracker.Api/appsettings.json`, and `backend/TaskTracker.Api/Program.cs`.

**Checkpoint**: Both project scaffolds use the approved stack; a new SQLite database migrates and contains three initial Tasks.

---

## Phase 2: Minimal API Endpoints and Validation

**Purpose**: Implement the contract-first `/api/tasks` API and validate its behavior before UI work.

- [ ] T010 [P] Define create/update request DTO shapes in `backend/TaskTracker.Api/Models/TaskRequests.cs`, using the canonical definitions in `specs/001-task-tracker-crud/data-model.md` for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate`.
- [ ] T011 Register .NET 10 Minimal API validation services and Problem Details support in `backend/TaskTracker.Api/Program.cs` without implementing Task-specific field rules or error-response behavior.
- [ ] T012 [P] Generate OpenAPI-derived TypeScript types and configure the shared typed client in `frontend/package.json`, `frontend/src/api/generated/openapi.ts`, and `frontend/src/api/client.ts` from `specs/001-task-tracker-crud/contracts/openapi.yaml`; keep direct `fetch` calls out of React components.
- [ ] T013 [P] Write contract-based HTTP integration tests for list, read-by-ID, create, update, delete, expected status codes, and missing Task IDs in `backend/TaskTracker.Api.Tests/TaskEndpointsTests.cs` using `specs/001-task-tracker-crud/contracts/openapi.yaml`; run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskEndpointsTests` and confirm they fail before the routes are implemented.
- [ ] T014 [P] Write field-validation and Problem Details integration tests in `backend/TaskTracker.Api.Tests/TaskValidationTests.cs`, covering the canonical definitions for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` in `specs/001-task-tracker-crud/data-model.md`, including optional DueDate and the Pending/InProgress/Completed values; run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskValidationTests` and confirm they fail before the validators/endpoints are implemented.
- [ ] T015 Run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskSeedMigrationTests` and confirm the file-backed migration/restart test now passes.
- [ ] T016 Implement server-side validation, field-keyed Problem Details responses, not-found responses, sanitized unexpected errors, and `GET /api/tasks`, `GET /api/tasks/{taskId}`, `POST`, `PUT`, and `DELETE` routes in `backend/TaskTracker.Api/Models/TaskRequests.cs`, `backend/TaskTracker.Api/Endpoints/TaskEndpoints.cs`, and `backend/TaskTracker.Api/Program.cs`, following `specs/001-task-tracker-crud/contracts/openapi.yaml` and the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T017 Run the API, validation, and persistence tests with `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj`.

**Checkpoint**: All contract routes, validation behavior, error responses, SQLite persistence, and one-time seed behavior pass backend tests.

---

## Phase 3: User Story 1 - View the Dashboard and Task List (Priority: P1) - MVP

**Goal**: Reproduce the workbook's dashboard/list hierarchy and let users search, sort, add, edit, and delete Tasks.

**Independent Test**: Render dashboard totals and sample/empty/loading/error states; verify overdue counts, table fields, search, sorting, and add/edit/delete actions.

### Tests for User Story 1

- [ ] T018 [P] [US1] Write UI-01 dashboard/list tests for total/In Progress/Completed/overdue counts, task columns, search, sorting, empty/loading/error states, and Add/Edit/Delete callbacks in `frontend/src/features/tasks/TaskDashboard.test.tsx`, using the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T019 [US1] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskDashboard.test.tsx` and confirm the new UI-01 tests fail before implementation.

### Implementation for User Story 1

- [ ] T020 [P] [US1] Implement the UI-01 dashboard cards and Task table, Pending/In Progress/Completed badges, due-date display, search, sorting, loading/empty/error states, and Add/Edit/Delete actions in `frontend/src/features/tasks/TaskDashboard.tsx`, using the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T021 [US1] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskDashboard.test.tsx` and confirm the UI-01 tests pass.

**Checkpoint**: UI-01 matches the dashboard/list hierarchy and is independently testable against saved Tasks.

---

## Phase 4: User Story 2 - Add or Edit a Task (Priority: P2)

**Goal**: Create or update Tasks through the workbook's side-by-side UI-02 task list and form, with Pending as the default status.

**Independent Test**: Mount UI-02 with and without an existing Task; verify summary cards, list search and sorting, valid create/update, field errors, Pending default, optional DueDate, cancellation, and preservation of entered values after an API failure.

### Tests for User Story 2

- [ ] T022 [P] [US2] Write UI-02 summary-card, task-list search and sorting, title-only creation (Pending default and omitted optional fields), exact status-choice, edit, optional DueDate without a required marker, validation, cancel, and API-failure tests in `frontend/src/features/tasks/TaskForm.test.tsx`, using canonical definitions for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T023 [US2] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskForm.test.tsx` and confirm the new UI-02 tests fail before implementation.

### Implementation for User Story 2

- [ ] T024 [P] [US2] Implement the UI-02 task summary cards and side-by-side task list/form, including case-insensitive title/description search and sorting by title, status, and due date; implement the reusable add/edit form, field-level validation, Pending default, optional DueDate, cancel behavior, and typed-client submission in `frontend/src/features/tasks/TaskForm.tsx`, following the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T025 [US2] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskForm.test.tsx` and confirm the UI-02 tests pass.

**Checkpoint**: UI-02 matches the side-by-side list/form design, creates and edits valid Tasks, and preserves saved data on cancel.

---

## Phase 5: User Story 3 - Confirm Task Deletion (Priority: P3)

**Goal**: Require confirmation before deleting a Task and preserve it when deletion is cancelled.

**Independent Test**: Mount UI-03 for a saved Task; verify confirm deletes it, cancel preserves it, and a not-found response is presented clearly.

### Tests for User Story 3

- [ ] T026 [P] [US3] Write UI-03 workbook-prompt, selected-task title, Confirm Delete/Cancel actions, cancellation, success, and not-found tests in `frontend/src/features/tasks/DeleteTaskDialog.test.tsx`, using canonical `Task.TaskId` and `Task.Title` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T027 [US3] Run `npm --prefix .\frontend test -- --run src/features/tasks/DeleteTaskDialog.test.tsx` and confirm the new UI-03 tests fail before implementation.

### Implementation for User Story 3

- [ ] T028 [P] [US3] Implement the compact UI-03 modal over the task list with the workbook's confirmation prompt, selected task title, Confirm Delete/Cancel actions, cancel behavior, typed-client deletion, and not-found feedback in `frontend/src/features/tasks/DeleteTaskDialog.tsx`, using canonical `Task.TaskId` and `Task.Title` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T029 [US3] Run `npm --prefix .\frontend test -- --run src/features/tasks/DeleteTaskDialog.test.tsx` and confirm the UI-03 tests pass.

**Checkpoint**: UI-03 deletes only after confirmation and leaves the Task unchanged when cancelled.

---

## Phase 6: User Story 4 - Review and Export Task Reports (Priority: P4)

**Goal**: Provide task-derived overdue and due-date-grouped reports with CSV export.

**Independent Test**: Verify report rows and groups against Tasks with completed, overdue, due-today, future, and missing due dates; verify CSV escaping and columns.

### Tests for User Story 4

- [ ] T030 [P] [US4] Write report tests for overdue rules, due-date grouping, no-due-date group, empty states, and CSV export/escaping in `frontend/src/features/reports/ReportsPage.test.tsx`, using canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T031 [US4] Run `npm --prefix .\frontend test -- --run src/features/reports/ReportsPage.test.tsx` and confirm the new report tests fail before implementation.

### Implementation for User Story 4

- [ ] T032 [P] [US4] Implement the overdue and due-date-grouped report views, no-due-date group, and CSV export with the five Task columns in `frontend/src/features/reports/ReportsPage.tsx` and `frontend/src/features/reports/reportUtils.ts`, using the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T033 [US4] Run `npm --prefix .\frontend test -- --run src/features/reports/ReportsPage.test.tsx` and confirm report tests pass.

**Checkpoint**: Reports match saved Task data and export valid CSV without adding API routes or domain data.

---

## Phase 7: User Story 5 - Configure Display Settings (Priority: P5)

**Goal**: Allow users to change the date display format and Light/Dark/System theme.

**Independent Test**: Change each preference, verify dates and colors update, reload the app, and verify both choices persist.

### Tests for User Story 5

- [ ] T034 [P] [US5] Write Settings tests for all date formats, Light/Dark/System themes (including System following the device preference), defaults, and persistence after reload in `frontend/src/features/settings/SettingsPage.test.tsx`.
- [ ] T035 [US5] Run `npm --prefix .\frontend test -- --run src/features/settings/SettingsPage.test.tsx` and confirm the new Settings tests fail before implementation.

### Implementation for User Story 5

- [ ] T036 [P] [US5] Implement the Settings page, persisted date-format/theme preferences, and shared MUI theme updates in `frontend/src/features/settings/SettingsPage.tsx`, `frontend/src/features/settings/preferences.ts`, and `frontend/src/theme.ts`.
- [ ] T037 [US5] Run `npm --prefix .\frontend test -- --run src/features/settings/SettingsPage.test.tsx` and confirm Settings tests pass.

**Checkpoint**: Settings change presentation only and remain selected after app reload.

---

## Phase 8: End-to-End Verification and Polish

**Purpose**: Compose all workbook screens and approved utility pages, then verify the POC against the refreshed acceptance tracker.

- [ ] T038 Write Playwright CRUD, dashboard/search/sort, report-export, and settings-persistence flows in `frontend/tests/task-crud.spec.ts`.
- [ ] T039 Start both applications using `specs/001-task-tracker-crud/quickstart.md`, then run `npm --prefix .\frontend run e2e` for `frontend/tests/task-crud.spec.ts` and confirm the flow detects missing app composition before integration.
- [ ] T040 Integrate UI-01, UI-02, UI-03, Reports, and Settings navigation, callbacks, list refresh, MUI shell, and success/error states in `frontend/src/pages/TasksPage.tsx` and `frontend/src/App.tsx`.
- [ ] T041 Run backend tests, frontend component tests, strict-TypeScript build, Playwright flows, and the launch instructions in `specs/001-task-tracker-crud/quickstart.md`.
- [ ] T042 Execute every row in `docs/acceptance/task-tracker-acceptance.xlsx` and record pass/fail evidence; verify CRUD, Pending status, optional DueDate, dashboard counts, reports/export, settings persistence, and sample tasks not restoring after deletion.
- [ ] T043 Update `specs/001-task-tracker-crud/quickstart.md` with final command corrections and observed end-to-end results.
- [ ] T044 Update `README.md` with the SQLite/MUI stack, screens, reports/settings scope, and validated local run/test commands.

**Checkpoint**: Every Excel acceptance criterion and each spec acceptance scenario has a recorded, reproducible result.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup and SQLite domain foundation)**: Starts immediately. T001-T004 are independent; T005 and T006 depend on their corresponding backend/frontend scaffolds. T007-T009 establish persistence.
- **Phase 2 (API and typed client)**: Depends on Phase 1. T010-T014 establish request models, validation, generated client, and red API tests; T015 verifies seed persistence; T016-T017 implement and validate API behavior.
- **User Story phases (3-7)**: US1-US4 depend on Phase 2; US5 depends on the MUI scaffold in Phase 1. Each story has targeted tests and an independently testable component/page. Stories may proceed in parallel when files remain separate.
- **Phase 8 (Composition and sign-off)**: Depends on all story checkpoints; app integration precedes E2E and refreshed acceptance sign-off.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2; delivers independently testable dashboard/list behavior.
- **US2 (P2)**: Can start after Phase 2; delivers the side-by-side list and reusable form.
- **US3 (P3)**: Can start after Phase 2; delivers the compact delete confirmation modal.
- **US4 (P4)**: Can start after Phase 2; derives reports from the Task collection.
- **US5 (P5)**: Can start after Phase 1 MUI setup; preferences affect frontend presentation only.
- **Cross-screen integration**: T040 depends on US1-US5 being complete.

### Key Task Dependencies

- T005 depends on T002; T006 depends on T003 and must be revalidated after the frontend package/configuration changes.
- T007 depends on T002; T008 depends on T005 and T007; T009 depends on T008.
- T010 depends on T007; T011 depends on T009 and T010.
- T012 depends on T003 and T006.
- T013 and T014 depend on T005 and T011 plus the OpenAPI contract; T015 depends on T008 and T009. T013-T015 precede T016 where applicable.
- T016 depends on T011, T013, and T014; T017 depends on T015 and T016.
- Each user-story test run depends on its test authoring task; its implementation follows the failing test, and the passing test follows implementation.
- T018-T021 follow T017; T022-T025, T026-T029, and T030-T033 also follow T017.
- T034-T037 follow the MUI scaffold task T003.
- T038-T039 follow all story component checks; T040 follows T038-T039 and T021, T025, T029, T033, and T037; T041-T044 follow integration.

### Parallel Opportunities

- T001, T002, T003, and T004 may run in parallel because they touch separate files/directories.
- T005 and T003 may run in parallel after T002; T006 follows T003 and can run alongside backend setup after its frontend prerequisite is complete.
- T012 can run alongside backend DTO/configuration tasks after Phase 1.
- T013 and T014 can be authored in separate test files in parallel; after T009, T015 can run alongside them.
- After test-first red checkpoints, T020, T024, T028, and T032 can be implemented in parallel because they touch separate feature files.
- T034-T037 can proceed in parallel with Reports work after the MUI scaffold; shared app-shell integration remains in T040.
- The five user stories can be assigned independently after the shared API foundation; only final application composition is shared.

## Parallel Examples

### User Story 1

After Phase 2, dashboard tests can be authored separately from the other story tests. Once the red checkpoint is recorded, the component can proceed alongside the other story components:

```text
Task T020: Implement frontend/src/features/tasks/TaskDashboard.tsx [US1]
Task T024: Implement frontend/src/features/tasks/TaskForm.tsx [US2]
Task T028: Implement frontend/src/features/tasks/DeleteTaskDialog.tsx [US3]
Task T032: Implement frontend/src/features/reports/ReportsPage.tsx [US4]
```

### User Story 2

The form and preferences use separate feature files from the dashboard, deletion, and reports; after the shared API/client foundation and test-first checkpoints they can proceed independently:

```text
Task T022: Write frontend/src/features/tasks/TaskForm.test.tsx [US2]
Task T020: Implement frontend/src/features/tasks/TaskDashboard.tsx [US1]
Task T028: Implement frontend/src/features/tasks/DeleteTaskDialog.tsx [US3]
Task T036: Implement frontend/src/features/settings/SettingsPage.tsx [US5]
```

### User Story 3

The confirmation modal has its own test and component files, so it can proceed alongside the dashboard, form, reports, and settings after Phase 2:

```text
Task T026: Write frontend/src/features/tasks/DeleteTaskDialog.test.tsx [US3]
Task T020: Implement frontend/src/features/tasks/TaskDashboard.tsx [US1]
Task T024: Implement frontend/src/features/tasks/TaskForm.tsx [US2]
Task T032: Implement frontend/src/features/reports/ReportsPage.tsx [US4]
```

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phase 1 and Phase 2.
2. Complete US1 and verify UI-01 independently.
3. Demonstrate the seeded dashboard/list and its action callbacks before continuing with the form and deletion flows.

### Incremental Delivery

1. Complete setup, EF Core/SQLite, and the API foundation.
2. Deliver UI-01, UI-02, and UI-03 as independent CRUD increments.
3. Deliver Reports and Settings as task-derived/presentation-only increments.
4. Integrate the app shell and run the complete Playwright and acceptance-tracker checks.

### Mapping to the Requested POC Phases

- Requested phase 1 (solution setup and Domain/EF Core with SQLite) maps to task Phase 1.
- Requested phase 2 (Minimal API endpoints and validation) maps to task Phase 2.
- Requested phase 3 (MUI frontend, screens, reports, settings) maps to task Phases 3-7, separated by user story for independent delivery.
- Requested phase 4 (end-to-end verification against the refreshed acceptance tracker) maps to task Phase 8.
