# Quickstart: Task Tracker CRUD

This guide validates the workbook-aligned Task Tracker POC end to end after implementation.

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
initial migration creates three sample tasks. Note the API URL printed by the application.

## Start the frontend

In a second terminal:

```powershell
Set-Location .\frontend
npm install
npm run generate:api
npm run dev
```

Open the local URL printed by Vite. The frontend's generated client must target the running API
URL according to its local development configuration.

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

From the repository root:

```powershell
dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj
npm --prefix .\frontend test -- --run
npm --prefix .\frontend run build
npm --prefix .\frontend run e2e
```

Ensure both applications are running before the Playwright end-to-end check. Expected result:
backend tests pass, including SQLite persistence and restart checks; frontend component and
browser tests pass for CRUD, reports, and settings; the strict-TypeScript production build
succeeds; and all ten manual acceptance checks above behave as specified.
