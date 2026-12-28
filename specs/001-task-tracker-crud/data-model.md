# Data Model: Task Tracker CRUD

## Task

Represents a single work item managed by the Task Tracker.

| Field | Type | Required | Rules |
|---|---|---:|---|
| `TaskId` | Integer | Yes | Primary key; assigned by the system and stable for the Task's lifetime |
| `Title` | String | Yes | 1–150 characters as submitted; non-whitespace; surrounding whitespace is trimmed before storage |
| `Description` | String or null | No | Maximum 500 characters |
| `Status` | Enum | Yes | `Open`, `InProgress`, or `Completed`; defaults to `Open` when creating |
| `DueDate` | Date or null | No | Calendar date without a time component |

### Status values

| Stored/API value | User-facing label |
|---|---|
| `Open` | Open |
| `InProgress` | In Progress |
| `Completed` | Completed |

No transition restrictions are specified: a Task may be changed from any allowed status to
any other allowed status.

## Relationships

Task is the only domain entity in scope and has no relationships to other entities.

## Initial sample records

The first database initialization inserts exactly three valid Tasks with distinct titles and
representative statuses. Fixed migration-managed seed data is applied once by the initial
migration; it is not repeated when an already-initialized database later contains no Tasks.

## API representations

- Read responses include all five fields.
- Create requests omit `TaskId`; the service assigns it. `Status` may be omitted and then
  defaults to `Open`.
- Update requests identify the Task by route `taskId` and supply all editable fields.
- `Description` and `DueDate` may be null; a null update clears the corresponding value.
- API date values use the ISO 8601 `YYYY-MM-DD` calendar-date representation.
