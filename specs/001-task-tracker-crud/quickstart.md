# Quickstart: Task Tracker

This guide runs and verifies the workbook-aligned Task Tracker POC.

Before implementation sign-off, record and verify each Given-When-Then scenario in
`docs/acceptance/task-tracker-acceptance.xlsx`.

## Prerequisites

- .NET 10 SDK
- Node.js LTS and npm
- A modern browser

## Start the backend

From the repository root:

```powershell
dotnet restore .\backend\TaskTracker.Api\TaskTracker.Api.csproj
dotnet run --project .\backend\TaskTracker.Api\TaskTracker.Api.csproj
```

The API applies pending migrations to the local `tasks.db` database. On a fresh database, the
initial migration creates three sample tasks. The development launch profile uses
`http://localhost:5086`.

## Start the frontend

In a second terminal:

```powershell
npm --prefix .\frontend ci
npm --prefix .\frontend run generate:api
npm --prefix .\frontend run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The generated API client
defaults to `http://localhost:5086`; set `VITE_API_BASE_URL` only when the API uses a different
address.

## Validate acceptance flows

1. **UI-01 list and initial data**: On first startup, confirm exactly three sample tasks appear
   with title, status, and due date. Confirm the list includes an action to add a task.
2. **UI-02 create**: Add a task with a valid title, default Pending status, optional
   description, and optional due date. Confirm it appears in UI-01.
3. **UI-02 validation and cancel**: Confirm the status choices are Pending, In Progress, and
   Completed. Leave DueDate blank on a valid task and save it. Try a blank title, a title over
   150 characters, and a description over 500 characters. Confirm invalid submissions are
   blocked with field feedback. Enter unsaved changes and cancel; confirm saved data is
   unchanged.
4. **UI-02 edit**: Change an existing task and save. Confirm the updated fields appear in UI-01.
5. **UI-03 delete**: Cancel one deletion and confirm the task remains. Confirm another deletion
   and confirm the task disappears from UI-01.
6. **Seed persistence**: Delete all tasks, stop and restart both applications, and confirm the
   three sample tasks do not return.
7. **Dashboard/search/sort**: Confirm summary cards match saved data; overdue excludes
   Completed tasks and tasks due today; search and sort change only the visible list.
8. **Reports**: Verify the overdue list and due-date groups, including the no-due-date group.
   Export each report to CSV and confirm the five Task columns and displayed rows are present.
9. **Settings**: Change the date format and Light/Dark/System theme, then reload the app and
   confirm the choices persist and apply to dates across task and report screens. Confirm System
   follows the device's appearance preference.
10. **API failure behavior**: Request an unknown TaskId and confirm a not-found response; submit
    invalid Task data and confirm field-specific validation errors.

## Automated checks

Run backend tests, frontend unit tests, and the strict-TypeScript production build from the
repository root:

```powershell
dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj
npm --prefix .\frontend run test:run -- --maxWorkers=1
npm --prefix .\frontend run build
```

To run Playwright without touching the normal `tasks.db`, start the API in a second terminal
with a new temporary database:

```powershell
$env:ConnectionStrings__TaskTracker = "Data Source=$env:TEMP\task-tracker-e2e-$([guid]::NewGuid().ToString('N')).db"
$env:ASPNETCORE_URLS = "http://127.0.0.1:5086"
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet run --no-launch-profile --project .\backend\TaskTracker.Api\TaskTracker.Api.csproj
```

Then run from the repository root:

```powershell
npm --prefix .\frontend run e2e -- --workers=1
```

Playwright starts Vite on `http://127.0.0.1:5174`. The E2E flow deletes its seeded tasks near
the end, so use only a disposable database for this run.

## Latest verified results

- Backend: `dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj` — 20 passed.
- Frontend: `npm --prefix .\frontend run test:run -- --maxWorkers=1` — 41 passed.
- Build: `npm --prefix .\frontend run build` — TypeScript check and Vite production build passed.
- Browser: `npm --prefix .\frontend run e2e -- --workers=1` — 5 Playwright flows passed,
  covering CRUD, dashboard/search/sort, both CSV reports, settings persistence/System theme,
  and deletion of all seed tasks without reseeding after reload.

Participant-based criteria SC-001 and SC-005, and user-timing criterion SC-002, still require
real-user studies; automated tests are not recorded as participant evidence.
