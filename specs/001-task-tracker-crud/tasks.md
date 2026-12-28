---
description: "Ordered implementation checklist for Task Tracker CRUD"
---

# Tasks: Task Tracker CRUD

**Input**: Design documents from `specs/001-task-tracker-crud/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`, and `quickstart.md`

**Tests**: Test-first tasks are included because the requested workflow requires end-to-end verification against the Excel acceptance criteria and the implementation plan specifies API, component, and browser tests.

**Organization**: Setup and shared API foundation precede the independently testable user-story increments. Final integration and acceptance verification follow the three screen stories.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel with other ready tasks in different files
- **[Story]**: User story label from `spec.md` (US1, US2, US3)
- Each task description names the exact project or documentation path it changes

## Phase 1: Solution Setup, Domain, and EF Core with SQLite

**Purpose**: Create the project skeleton, acceptance tracker, Task model, and persistent database.

- [ ] T001 [P] Create `docs/acceptance/task-tracker-acceptance.xlsx` by mapping every Given-When-Then scenario in `specs/001-task-tracker-crud/spec.md` to a trackable acceptance row.
- [ ] T002 [P] Create the .NET 10 solution and Minimal API project in `backend/TaskTracker.sln`, `backend/TaskTracker.Api/TaskTracker.Api.csproj`, and `backend/TaskTracker.Api/Program.cs`.
- [ ] T003 [P] Scaffold the React 18, Vite, strict-TypeScript, and Tailwind app in `frontend/package.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, and `frontend/src/main.tsx`.
- [ ] T004 [P] Add root ignore rules for `backend/TaskTracker.Api/tasks.db`, .NET build output, `frontend/node_modules/`, and frontend build output in `.gitignore`.
- [ ] T005 [P] Create the xUnit and `WebApplicationFactory` test project, reference `backend/TaskTracker.Api/TaskTracker.Api.csproj`, expose the API entry point for the test host, and add it to the solution in `backend/TaskTracker.Api.Tests/TaskTracker.Api.Tests.csproj`, `backend/TaskTracker.Api/Program.cs`, and `backend/TaskTracker.sln`.
- [ ] T006 [P] Configure Vitest, React Testing Library, Playwright, and their npm scripts in `frontend/package.json`, `frontend/vitest.config.ts`, and `frontend/playwright.config.ts`.
- [ ] T007 [P] Implement the Task entity, status enum, and EF Core context in `backend/TaskTracker.Api/Models/TaskEntity.cs`, `backend/TaskTracker.Api/Models/TaskStatus.cs`, and `backend/TaskTracker.Api/Data/TaskDbContext.cs`, using the canonical definitions in `specs/001-task-tracker-crud/data-model.md` for `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate`.
- [ ] T008 [P] Write the file-backed migration/restart test in `backend/TaskTracker.Api.Tests/TaskSeedMigrationTests.cs`, then run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskSeedMigrationTests` and confirm it fails before migration-managed sample data exists.
- [ ] T009 [P] Create the initial SQLite migration with fixed three-row sample seed and configure the file-backed `tasks.db` connection, migration startup, and development-only Vite CORS in `backend/TaskTracker.Api/Migrations/`, `backend/TaskTracker.Api/Data/TaskDbContext.cs`, `backend/TaskTracker.Api/appsettings.json`, and `backend/TaskTracker.Api/Program.cs`.

**Checkpoint**: Both projects build; a new database migrates and contains three initial Tasks.

---

## Phase 2: Minimal API Endpoints and Validation

**Purpose**: Implement the contract-first `/api/tasks` API and validate its behavior before UI work.

- [ ] T010 [P] Define create/update request DTO shapes in `backend/TaskTracker.Api/Models/TaskRequests.cs`, using the canonical definitions in `specs/001-task-tracker-crud/data-model.md` for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate`.
- [ ] T011 Register .NET 10 Minimal API validation and consistent Problem Details handling in `backend/TaskTracker.Api/Program.cs`; return field-keyed validation errors, not-found responses, and sanitized unexpected errors.
- [ ] T012 [P] Generate OpenAPI-derived TypeScript types and configure the shared typed client in `frontend/package.json`, `frontend/src/api/generated/openapi.ts`, and `frontend/src/api/client.ts` from `specs/001-task-tracker-crud/contracts/openapi.yaml`; keep direct `fetch` calls out of React components.
- [ ] T013 [P] Write contract-based HTTP integration tests for list, read-by-ID, create, update, delete, expected status codes, and missing Task IDs in `backend/TaskTracker.Api.Tests/TaskEndpointsTests.cs` using `specs/001-task-tracker-crud/contracts/openapi.yaml`; run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskEndpointsTests` and confirm they fail before the routes are implemented.
- [ ] T014 [P] Write field-validation and Problem Details integration tests in `backend/TaskTracker.Api.Tests/TaskValidationTests.cs`, covering the canonical definitions for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` in `specs/001-task-tracker-crud/data-model.md`; run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskValidationTests` and confirm they fail before the validators/endpoints are implemented.
- [ ] T015 Run `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj --filter FullyQualifiedName~TaskSeedMigrationTests` and confirm the file-backed migration/restart test now passes.
- [ ] T016 Implement server-side validation and `GET /api/tasks`, `GET /api/tasks/{taskId}`, `POST`, `PUT`, and `DELETE` routes in `backend/TaskTracker.Api/Models/TaskRequests.cs`, `backend/TaskTracker.Api/Endpoints/TaskEndpoints.cs`, and `backend/TaskTracker.Api/Program.cs`, following `specs/001-task-tracker-crud/contracts/openapi.yaml` and the canonical `Task.TaskId`, `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T017 Run the API, validation, and persistence tests with `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj`.

**Checkpoint**: All contract routes, validation behavior, error responses, SQLite persistence, and one-time seed behavior pass backend tests.

---

## Phase 3: User Story 1 - View and Manage Task List (Priority: P1) - MVP

**Goal**: Display saved Tasks and let users choose add, edit, and delete actions from UI-01.

**Independent Test**: Render the list with sample, empty, loading, and error states; verify title/status/due date display and that add/edit/delete actions invoke their expected callbacks.

### Tests for User Story 1

- [ ] T018 [P] [US1] Write UI-01 list, empty/loading/error, and action callback tests in `frontend/src/features/tasks/TaskList.test.tsx`, using the canonical `Task.TaskId`, `Task.Title`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T019 [US1] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskList.test.tsx` and confirm the new UI-01 tests fail before implementation.

### Implementation for User Story 1

- [ ] T020 [P] [US1] Implement the UI-01 Task list, status label, due-date display, loading/empty/error states, and add/edit/delete callbacks in `frontend/src/features/tasks/TaskList.tsx`, using the canonical `Task.TaskId`, `Task.Title`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T021 [US1] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskList.test.tsx` and confirm the UI-01 tests pass.

**Checkpoint**: UI-01 is independently testable against saved Tasks and exposes the add, edit, and delete actions.

---

## Phase 4: User Story 2 - Add or Edit a Task (Priority: P2)

**Goal**: Create or update Tasks through UI-02 with Open as the default status.

**Independent Test**: Mount UI-02 with and without an existing Task; verify valid create/update, field errors, default status, cancellation, and preservation of entered values after an API failure.

### Tests for User Story 2

- [ ] T022 [P] [US2] Write UI-02 create/edit, default-status, validation, cancel, and API-failure tests in `frontend/src/features/tasks/TaskForm.test.tsx`, using canonical definitions for `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T023 [US2] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskForm.test.tsx` and confirm the new UI-02 tests fail before implementation.

### Implementation for User Story 2

- [ ] T024 [P] [US2] Implement the add/edit form, field-level validation, Open default, cancel behavior, and typed-client submission in `frontend/src/features/tasks/TaskForm.tsx`, following the canonical `Task.Title`, `Task.Description`, `Task.Status`, and `Task.DueDate` definitions in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T025 [US2] Run `npm --prefix .\frontend test -- --run src/features/tasks/TaskForm.test.tsx` and confirm the UI-02 tests pass.

**Checkpoint**: UI-02 creates valid Tasks, edits existing Tasks, rejects invalid fields, and does not change saved data on cancel.

---

## Phase 5: User Story 3 - Confirm Task Deletion (Priority: P3)

**Goal**: Require confirmation before deleting a Task and preserve it when deletion is cancelled.

**Independent Test**: Mount UI-03 for a saved Task; verify confirm deletes it, cancel preserves it, and a not-found response is presented clearly.

### Tests for User Story 3

- [ ] T026 [P] [US3] Write UI-03 confirmation, cancellation, success, and not-found tests in `frontend/src/features/tasks/DeleteTaskDialog.test.tsx`, identifying the selected item by canonical `Task.TaskId` in `specs/001-task-tracker-crud/data-model.md`.
- [ ] T027 [US3] Run `npm --prefix .\frontend test -- --run src/features/tasks/DeleteTaskDialog.test.tsx` and confirm the new UI-03 tests fail before implementation.

### Implementation for User Story 3

- [ ] T028 [P] [US3] Implement the UI-03 confirmation modal, cancel behavior, typed-client deletion, and not-found feedback in `frontend/src/features/tasks/DeleteTaskDialog.tsx`, using canonical `Task.TaskId` from `specs/001-task-tracker-crud/data-model.md`.
- [ ] T029 [US3] Run `npm --prefix .\frontend test -- --run src/features/tasks/DeleteTaskDialog.test.tsx` and confirm the UI-03 tests pass.

**Checkpoint**: UI-03 deletes only after confirmation and leaves the Task unchanged when cancelled.

---

## Phase 6: End-to-End Verification and Polish

**Purpose**: Integrate the three screens and verify the complete POC against the Excel tracker.

- [ ] T030 Write a Playwright create/edit/reload/delete browser flow in `frontend/tests/task-crud.spec.ts`, including the first-use sample list and cancellation behavior.
- [ ] T031 Start both applications using `specs/001-task-tracker-crud/quickstart.md`, then run `npm --prefix .\frontend run e2e` for `frontend/tests/task-crud.spec.ts` and confirm it detects missing screen integration before composing the application page.
- [ ] T032 Integrate UI-01, UI-02, and UI-03 callbacks, list refresh, and success/error states in `frontend/src/pages/TasksPage.tsx` and `frontend/src/App.tsx`.
- [ ] T033 Run backend tests, frontend component tests, strict-TypeScript build, Playwright flow, and the launch instructions in `specs/001-task-tracker-crud/quickstart.md`.
- [ ] T034 Execute every row in `docs/acceptance/task-tracker-acceptance.xlsx` and record pass/fail evidence; verify the sample Tasks are not restored after deleting all Tasks.
- [ ] T035 Update `specs/001-task-tracker-crud/quickstart.md` with any final command corrections and the observed end-to-end results.

**Checkpoint**: Every Excel acceptance criterion and each spec acceptance scenario has a recorded, reproducible result.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup and Domain/EF Core)**: Starts immediately. T001-T004 are independent; T005 and T006 follow their respective backend/frontend scaffolds; domain and database tasks then run in order.
- **Phase 2 (Minimal API and validation)**: Depends on Phase 1. DTO validation and the typed client can proceed independently; API contract tests are written before endpoint implementation.
- **User Story phases (3-5)**: Depend on Phase 2. Each story has its own component and tests; US1, US2, and US3 can be implemented in parallel after their test-first red checkpoints.
- **Phase 6 (End-to-end verification)**: Depends on all three user-story checkpoints; integration precedes final browser and Excel acceptance sign-off.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2; provides an independently testable list and action callbacks.
- **US2 (P2)**: Can start after Phase 2; its form is independently tested and does not depend on US1 internals.
- **US3 (P3)**: Can start after Phase 2; its confirmation component is independently tested and does not depend on US1/US2 internals.
- **Cross-screen integration**: T032 depends on US1, US2, and US3 being complete.

### Key Task Dependencies

- T005 depends on T002; T006 depends on T003.
- T007 depends on T002; T008 depends on T005 and T007; T009 depends on T008.
- T010 depends on T007; T011 depends on T009 and T010.
- T012 depends on T003 and T006.
- T013 and T014 depend on T005 and T011 plus the OpenAPI contract; T015 depends on T008 and T009. T013-T015 precede T016 where applicable.
- T016 depends on T011, T013, and T014; T017 depends on T015 and T016.
- Each user-story test run depends on its test authoring task; its implementation follows the failing test, and the passing test follows implementation.
- T030-T031 follow all story components; T032 follows T030-T031 and all story checkpoints; T033-T035 follow integration.

### Parallel Opportunities

- T001-T004 may run in parallel because they touch separate files/directories.
- T005 and T006 may run in parallel after T002 and T003 respectively.
- T012 can run alongside backend DTO/configuration tasks after Phase 1.
- T013 and T014 can be authored in separate test files in parallel; after T009, T015 can run alongside them.
- After test-first red checkpoints, T020, T024, and T028 can be implemented in parallel because they touch separate UI component files.
- The three user stories can be assigned independently after the shared API foundation; only final application composition is shared.

## Parallel Examples

### User Story 1

After Phase 2, its test can be authored separately from the other story tests. Once its red checkpoint is recorded, its component can proceed alongside the US2 and US3 component implementations:

```text
Task T020: Implement frontend/src/features/tasks/TaskList.tsx [US1]
Task T024: Implement frontend/src/features/tasks/TaskForm.tsx [US2]
Task T028: Implement frontend/src/features/tasks/DeleteTaskDialog.tsx [US3]
```

### User Story 2

The form tests and implementation use separate files from the other stories; after the shared API/client foundation and each red test checkpoint, the form component can be developed in parallel:

```text
Task T022: Write frontend/src/features/tasks/TaskForm.test.tsx [US2]
Task T020: Implement frontend/src/features/tasks/TaskList.tsx [US1]
Task T028: Implement frontend/src/features/tasks/DeleteTaskDialog.tsx [US3]
```

### User Story 3

The confirmation modal has its own test and component files, so it can proceed alongside the list and form increments after Phase 2:

```text
Task T026: Write frontend/src/features/tasks/DeleteTaskDialog.test.tsx [US3]
Task T020: Implement frontend/src/features/tasks/TaskList.tsx [US1]
Task T024: Implement frontend/src/features/tasks/TaskForm.tsx [US2]
```

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phase 1 and Phase 2.
2. Complete US1 and verify UI-01 independently.
3. Demonstrate the seeded task list and its action callbacks before continuing with form and delete behavior.

### Incremental Delivery

1. Complete setup, EF Core/SQLite, and the API foundation.
2. Deliver UI-01 (US1), then independently deliver UI-02 (US2) and UI-03 (US3).
3. Integrate the screens and run the complete Playwright and Excel acceptance checks.

### Mapping to the Requested POC Phases

- Requested phase 1 (solution setup and Domain/EF Core with SQLite) maps to task Phase 1.
- Requested phase 2 (Minimal API endpoints and validation) maps to task Phase 2.
- Requested phase 3 (React frontend screens) maps to task Phases 3, 4, and 5, separated by user story for independent delivery.
- Requested phase 4 (end-to-end verification against Excel acceptance criteria) maps to task Phase 6.
