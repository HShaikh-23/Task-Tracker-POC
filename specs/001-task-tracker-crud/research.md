# Research: Task Tracker CRUD

## Decisions

### Backend and persistence

- **Decision**: Use ASP.NET Core Minimal APIs with EF Core 10 and its SQLite provider. Manage
  schema changes through EF Core migrations and keep application data in a file-backed
  `tasks.db`.
- **Rationale**: This is the stack required by the user and constitution. Migrations make local
  schema changes reproducible and support data-preserving upgrades. Integration tests can use
  an open in-memory SQLite connection, while restart tests use a temporary file-backed
  database.
- **Alternatives considered**: `EnsureCreated` bypasses migrations; a non-relational fake does
  not verify SQLite behavior.
- **References**:
  - [EF Core SQLite provider](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/)
  - [EF Core migrations](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/)
  - [EF Core testing without the database](https://learn.microsoft.com/en-us/ef/core/testing/testing-without-the-database)

### Contract-first API and client generation

- **Decision**: Keep the OpenAPI document in the feature's `contracts/` directory and treat it
  as the source of truth. Generate TypeScript API types with `openapi-typescript` and use the
  typed `openapi-fetch` client. React components must not call `fetch` directly.
- **Rationale**: The project constitution explicitly requires an OpenAPI-first API and a
  generated TypeScript client. A checked-in contract makes routes, schemas, validation, and
  error responses reviewable before implementation. Generated types provide compile-time
  checking, not runtime validation, so API integration tests remain necessary.
- **Alternatives considered**: Relying only on runtime API metadata or manually duplicating API
  request/response types in the frontend; these weaken the contract-first guarantee.
- **References**:
  - [ASP.NET Core OpenAPI overview](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0)
  - [openapi-typescript](https://openapi-ts.dev/introduction)
  - [openapi-fetch](https://openapi-ts.dev/openapi-fetch/)

### API behavior, validation, and errors

- **Decision**: Use collection/item routes under `/api/tasks`; return `201 Created` for creation,
  `200 OK` for successful reads and updates, and `204 No Content` for deletion. Use one
  `application/problem+json` policy for validation, malformed requests, not-found responses,
  and sanitized unexpected errors. Validate request DTOs on the server using .NET 10 Minimal
  API validation and verify that each rule executes.
- **Rationale**: Explicit status codes support predictable client behavior. Field-keyed
  validation errors can be shown beside UI-02 inputs. Exception details must not be exposed
  outside development.
- **Alternatives considered**: Returning `200` for every operation or unstructured error
  strings; these obscure outcomes and complicate reliable UI handling.
- **References**:
  - [Minimal API validation in .NET 10](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/validation?view=aspnetcore-10.0)
  - [ASP.NET Core API error handling](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling-api?view=aspnetcore-10.0)
  - [OpenAPI Specification](https://spec.openapis.org/oas/v3.0.3)

### One-time sample data

- **Decision**: Include three valid sample Task rows as fixed migration-managed seed data in
  the initial schema migration. Do not seed at startup whenever the Task table is empty.
- **Rationale**: Initial migration data is applied when a fresh database is initialized. A
  later user deletion remains effective because the initial migration is not reapplied to an
  already-migrated database. EF Core runtime seeding hooks run during initialization even when
  no migration is applied; implementing that strategy would require a durable seed-version
  marker.
- **Alternatives considered**: Re-seeding whenever no tasks exist violates the clarified
  requirement that deleted sample tasks must not return.
- **Reference**:
  - [EF Core data seeding](https://learn.microsoft.com/en-us/ef/core/modeling/data-seeding)

### Frontend and testing

- **Decision**: Use React 18 with Vite, strict TypeScript, and Tailwind CSS. Use Vitest and
  React Testing Library for component tests, Playwright for a focused browser CRUD flow, and
  xUnit with `WebApplicationFactory` for backend HTTP integration tests.
- **Rationale**: Component tests cover user-visible form and error behavior; API tests verify
  actual HTTP and SQLite behavior. Include a file-backed restart test for migrations,
  persistence, and no-reseed-after-delete behavior. Browser assertions should wait for
  observable outcomes, and component tests should query accessible roles and labels.
- **Alternatives considered**: Manual browser-only verification is useful for final acceptance
  but insufficient for repeatable validation of form and API failure cases.
- **References**:
  - [Vite TypeScript support](https://vite.dev/guide/features.html#typescript)
  - [React Testing Library queries](https://testing-library.com/docs/queries/about/)
  - [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0)
  - [Playwright best practices](https://playwright.dev/docs/best-practices)
  - [React effect lifecycle](https://react.dev/reference/react/useEffect)
  - [Tailwind class detection](https://tailwindcss.com/docs/detecting-classes-in-source-files)

## Resolved Unknowns

- **Performance target**: No throughput or service-latency target is required for this local
  single-user POC; use the measurable user-task completion target in SC-002.
- **Runtime target**: Local Windows development with a browser frontend, .NET 10 API, and local
  SQLite database.
- **Sample seeding**: Exactly three records on first database initialization; deleting all
  records does not trigger re-seeding.
- **API wire status**: The API uses `InProgress` as the enum token; the UI displays it as
  “In Progress” to match the specification's human-readable label.
- **Request validation**: Use .NET 10 Minimal API validation with annotated request DTOs and
  test every rule. Generated TypeScript types do not replace server-side validation.
- **Failure behavior**: Handle non-success HTTP responses, network failures, and empty `204`
  responses separately. Do not expose exception details outside development.
- **List behavior**: Show loading, empty, and error states. Reflect create/update/delete changes
  only after success and avoid applying stale list responses.
- **Styling**: Use complete static Tailwind class names so build-time class detection can find
  all used variants.
