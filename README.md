# Task Tracker POC

A single-user task tracker aligned with the supplied workbook and screen references.

- **Backend**: .NET 10 Minimal API, EF Core, and SQLite (`tasks.db`)
- **Frontend**: React 18, Vite, strict TypeScript, and Material UI
- **Task fields**: integer ID, required title (150 characters maximum), optional description
  (500 characters maximum), Pending/In Progress/Completed status, and optional due date
- **Screens**: Dashboard, task management with a side-by-side add/edit form, delete confirmation,
  overdue and due-date reports with CSV export, and persisted display settings

## Run locally

```powershell
dotnet run --project .\backend\TaskTracker.Api\TaskTracker.Api.csproj
```

In another terminal:

```powershell
npm --prefix .\frontend ci
npm --prefix .\frontend run dev
```

Open the Vite URL (normally `http://localhost:5173`). The API starts at
`http://localhost:5086` and initializes the local SQLite database with three sample tasks only
when the database is first created.

## Verify

```powershell
dotnet test .\backend\TaskTracker.Api.Tests\TaskTracker.Api.Tests.csproj
npm --prefix .\frontend run test:run -- --maxWorkers=1
npm --prefix .\frontend run build
```

For browser acceptance tests, run the API with an isolated SQLite database and then run
`npm --prefix .\frontend run e2e -- --workers=1`. Playwright starts Vite on port 5174. The
[feature quickstart](specs/001-task-tracker-crud/quickstart.md) includes the isolated database
command, acceptance coverage, and the latest verified results.
