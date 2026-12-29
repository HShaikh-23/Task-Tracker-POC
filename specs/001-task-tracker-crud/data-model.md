# Data Model: Task Tracker CRUD

## Task

Represents a single work item managed by the Task Tracker.

| Field | Type | Required | Rules |
|---|---|---:|---|
| `TaskId` | Integer | Yes | Primary key; assigned by the system and stable for the Task's lifetime |
| `Title` | String | Yes | 1–150 characters as submitted; non-whitespace; surrounding whitespace is trimmed before storage |
| `Description` | String or null | No | Maximum 500 characters |
| `Status` | Enum | Yes | `Pending`, `InProgress`, or `Completed`; defaults to `Pending` when creating |
| `DueDate` | Date or null | No | Calendar date without a time component |

### Status values

| Stored/API value | User-facing label |
|---|---|
| `Pending` | Pending |
| `InProgress` | In Progress |
| `Completed` | Completed |

No transition restrictions are specified: a Task may be changed from any allowed status to
any other allowed status.

## Derived task views and preferences

- Dashboard status totals are derived from the Task collection. `Overdue` means `DueDate` is
  before the user's local current date and `Status` is not `Completed`.
- The due-date report groups Tasks by calendar date in ascending order and puts Tasks with no
  DueDate in a separate group.
- Reports do not add domain entities. CSV export includes `TaskId`, `Title`, `Description`,
  `Status`, and `DueDate`; dates use ISO `YYYY-MM-DD` form in the file.
- Display preferences are not Task data. Date format choices are `MMM d, yyyy`, `MM/dd/yyyy`,
  and `yyyy-MM-dd`; theme choices are `Light`, `Dark`, and `System`. Defaults are `MMM d, yyyy`
  and `Light`. System theme follows the device's appearance preference.

## Relationships

Task is the only domain entity in scope and has no relationships to other entities.

## Initial sample records

The first database initialization inserts exactly three valid Tasks with distinct titles and
representative statuses. Fixed migration-managed seed data is applied once by the initial
migration; it is not repeated when an already-initialized database later contains no Tasks.

## API representations

- Read responses include all five fields.
- Create requests omit `TaskId`; the service assigns it. `Status` may be omitted and then
  defaults to `Pending`.
- Update requests identify the Task by route `taskId` and supply all editable fields.
- `Description` and `DueDate` may be null; a null update clears the corresponding value.
- API date values use the ISO 8601 `YYYY-MM-DD` calendar-date representation.
