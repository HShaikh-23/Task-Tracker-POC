<!--
Sync Impact Report:
- Version change: 1.1.0 -> 2.0.0
- Modified principles: II clarifies task-derived reports and presentation settings; IV replaces Tailwind with Material UI
- Modified platform constraints: Status Open -> Pending; SQLite remains required
- Added sections: None
- Removed sections: None
- Follow-up TODOs: None
-->
# Task Tracker – Mini CRUD POC Constitution

## Core Principles

### I. Spec-Driven CRUD Lifecycle
Every implementation step MUST originate from the approved `spec.md`. Code MUST NOT be written
until the CRUD behavior for the Task entity is mapped to UI-01, UI-02, and UI-03 screen IDs.
This traceability prevents implementation drift and keeps each change tied to an approved
requirement.

### II. Single Entity Focus (YAGNI)
Task MUST remain the only domain entity. Task-derived reports and presentation-only settings
are allowed, but MUST NOT add domain entities or tables. Authentication, roles, functional
notifications, and unrelated domain features MUST NOT be introduced. This keeps the POC
focused on the Task lifecycle.

### III. Contract-First API Development
The OpenAPI document MUST be the source of truth for the Task API. The React frontend MUST
consume a generated TypeScript client rather than making manual fetch calls. API changes
MUST include contract updates and corresponding generated client updates.

### IV. Modern Stack (.NET 10, SQLite, and Material UI)
The backend MUST use C# 13, .NET 10, Minimal APIs, and EF Core with a local SQLite database
file named `tasks.db`. The frontend MUST use React 18, Vite, strict TypeScript, and Material UI
(MUI) to implement the supplied screen designs. Deviations require an approved constitution
amendment and a documented migration rationale.

### V. Verified Acceptance
A Task MUST be marked completed only when it satisfies the Acceptance Criteria in the Excel
tracker. Each acceptance criterion MUST have a direct, reproducible verification before the
corresponding feature is accepted.

## Platform and Data Constraints

- **Task entity:** TaskId is the integer primary key.
- **Required title:** Title is a string of at most 150 characters and MUST be provided.
- **Description:** Description is an optional string of at most 500 characters.
- **Status:** Status MUST be one of Pending, In Progress, or Completed; new Tasks MUST default
  to Pending.
- **Due date:** DueDate MUST be stored as a date value.
- **API route:** Task operations MUST be exposed under `/api/tasks`.
- **Persistence:** Task data MUST persist in the local SQLite database file `tasks.db`.

## Development Workflow

1. Start from an approved feature specification and acceptance criteria.
2. Update the OpenAPI contract before implementing API behavior.
3. Implement the smallest focused change that satisfies the specification.
4. Generate or update the React TypeScript client from the API contract.
5. Verify CRUD behavior, persistence, and acceptance criteria before completion.
6. Review changes for adherence to the five core principles and the platform constraints.

## Governance

This constitution supersedes other project practice documents. Amendments MUST document the
change, update the Sync Impact Report, and include a migration or compatibility plan when
existing behavior changes.

- **Amendment procedure:** Amendments require an explicit proposal, repository review, and
  synchronization of this constitution with any directly affected specifications or runtime
  guidance.
- **Versioning policy:** Constitutional versions use MAJOR.MINOR.PATCH. MAJOR increments for
  backward-incompatible governance or principle removals or redefinitions; MINOR increments
  for new or materially expanded principles or sections; PATCH increments for clarifications,
  wording, and non-semantic refinements.
- **Compliance review:** Every pull request MUST be checked against the core principles,
  platform constraints, and development workflow. Complexity or a scope deviation MUST be
  justified in the feature specification and approved before implementation.

**Version**: 2.0.0 | **Ratified**: 2026-12-28 | **Last Amended**: 2026-12-29
