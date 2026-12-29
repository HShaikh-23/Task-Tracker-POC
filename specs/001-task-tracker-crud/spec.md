# Feature Specification: Task Tracker CRUD

**Feature Branch**: `001-task-tracker-crud`

**Created**: 2026-12-28

**Status**: Draft

**Input**: Align the Task Tracker POC with the supplied workbook and screen references. The approved scope includes the Task CRUD flows, dashboard/list, reusable add/edit form, delete confirmation, task reports, and display settings.

## Clarifications

### Session 2026-12-28

- Q: Should the task list start empty, or include sample tasks when the app first opens? → A: Include sample tasks.
- Q: Should sample tasks be added only when there are no saved tasks, or every time the app starts? → A: Add sample tasks only when no tasks exist.
- Q: How many sample tasks should appear on first use? → A: Three.
- Q: What status should a newly created task have by default? → A: Pending.
- Q: If a user deletes all tasks, should the sample tasks come back the next time the app opens? → A: Seed samples only when storage is first initialized; do not restore them after deletion.

### Session 2026-12-29

- Q: Which task status values should the POC use? → A: Pending, In Progress, and Completed; Pending replaces Open.
- Q: Which Reports and Settings features should be functional? → A: Reports show overdue tasks and tasks grouped by due date, with CSV export; Settings allow date-format and theme choices.
- Q: Should DueDate be required because the UI-02 image shows a required marker? → A: No. DueDate remains optional as defined in the workbook's Data_API sheet; the form must not mark it required.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View the Dashboard and Task List (Priority: P1)

A user opens the dashboard to see task totals and task details, search or sort the list, and
choose an add, edit, or delete action.

**Why this priority**: The list is the primary entry point for all task CRUD operations and
the dashboard summarizes the current workload at a glance.

**Independent Test**: Verify the dashboard cards against saved tasks, search and sort the task
table, and confirm its Add, Edit, and Delete actions open the appropriate flows.

**Acceptance Scenarios**:

1. **Given** tasks exist, **When** the user opens UI-01, **Then** the dashboard shows total,
   In Progress, Completed, and overdue counts and a table with title, description, status, due
   date, and row actions.
2. **Given** task storage is being initialized for the first time, **When** the user opens UI-01,
   **Then** the system adds and displays three sample tasks and provides a clear action to add a
   task.
3. **Given** the user has deleted all tasks after initial setup, **When** the user reopens UI-01,
   **Then** the system shows an empty-state message and a clear action to add a task, and does
   not restore the sample tasks.
4. **Given** the task list is displayed, **When** the user searches by text,
   **Then** matching task titles or descriptions are shown without changing saved tasks.
5. **Given** the task list is displayed, **When** the user sorts by title, status, or due date,
   **Then** the visible rows are ordered by the selected column and direction.
6. **Given** the task list is displayed, **When** the user chooses to add or edit a task,
   **Then** the system opens UI-02 for that operation.
7. **Given** the task list is displayed, **When** the user chooses to delete a task,
   **Then** the system opens UI-03 for that task.

---

### User Story 2 - Add or Edit a Task (Priority: P2)

A user creates or changes a task in the reusable form shown beside the task list.

**Why this priority**: Creating and updating task details is required to keep the task tracker
accurate and useful.

**Independent Test**: Can be fully tested by submitting a new valid task and editing an existing
valid task, including validation and cancellation, independently of deletion.

**Acceptance Scenarios**:

1. **Given** the user opens UI-02, **When** the task-management view loads, **Then** it shows
   total, Completed, In Progress, and Pending task counts above the task list and side-by-side
   add/edit form.
2. **Given** the user opens UI-02 for a new task, **When** the user provides a title, status,
   optional description, and optional due date and submits the form, **Then** the task is saved
   and appears in the list with a system-assigned TaskId.
3. **Given** the user opens UI-02 for a new task, **When** the user enters only a valid title
   and submits the form, **Then** the task is saved with Pending status, no description, no due
   date, and a system-assigned TaskId.
4. **Given** the user opens UI-02 for a new task, **When** the user selects a status,
   **Then** the available choices are exactly Pending, In Progress, and Completed.
5. **Given** an existing task is selected, **When** the user changes its details and submits
   UI-02, **Then** the saved changes appear in the task list after a successful update.
6. **Given** the user opens UI-02, **When** the title is blank, whitespace-only, or exceeds
   150 characters,
   **Then** the system prevents submission and identifies the title validation problem.
7. **Given** the user opens UI-02, **When** the description exceeds 500 characters or the status
   is outside Pending, In Progress, or Completed, **Then** the system prevents submission and
   identifies the validation problem.
8. **Given** the user has entered unsaved form data, **When** the user cancels the operation,
   **Then** the system closes UI-02 without changing the saved task.
9. **Given** the user opens UI-02, **When** the user leaves DueDate blank and submits a valid
   task, **Then** the task is saved without a due date and no required-field error is shown.

---

### User Story 3 - Confirm Task Deletion (Priority: P3)

A user selects a task for deletion and must confirm or cancel the destructive action.

**Why this priority**: A confirmation step prevents accidental loss of task data.

**Independent Test**: Can be fully tested by confirming and cancelling deletion for existing
tasks.

**Acceptance Scenarios**:

1. **Given** UI-03 is opened for a task, **When** the confirmation is displayed,
   **Then** it identifies the selected task by title and provides separate Delete and Cancel
   actions.
2. **Given** UI-03 is open for an existing task, **When** the user confirms deletion,
   **Then** the task is removed and no longer appears in UI-01.
3. **Given** UI-03 is open for an existing task, **When** the user cancels deletion,
   **Then** the task remains unchanged and UI-01 remains visible.
4. **Given** UI-03 is open, **When** the user confirms deletion but the task no longer exists,
   **Then** the system reports that the task could not be found and closes the confirmation
   state.

---

### User Story 4 - Review and Export Task Reports (Priority: P4)

A user reviews overdue tasks or groups tasks by due date and can export the report data.

**Why this priority**: The workbook's navigation design includes Reports, and the requested POC
scope includes task-derived reporting without adding another domain entity.

**Independent Test**: Verify overdue and due-date-grouped report contents against saved tasks,
then verify the exported CSV contains the same task rows and fields.

**Acceptance Scenarios**:

1. **Given** tasks exist, **When** the user opens Reports, **Then** the overdue report includes
   tasks whose due date is before the user's local current date and whose status is not
   Completed.
2. **Given** tasks exist, **When** the user opens the due-date report, **Then** tasks are
   grouped by calendar due date in ascending order, with tasks without a due date in a separate
   group.
3. **Given** a report is displayed, **When** the user exports it, **Then** a CSV download
   contains the displayed task rows with TaskId, Title, Description, Status, and DueDate.
4. **Given** no tasks match a report, **When** the user opens that report, **Then** the page
   shows a clear empty state.

---

### User Story 5 - Configure Display Settings (Priority: P5)

A user changes the date format or theme to make task information easier to read.

**Why this priority**: The workbook's screen design includes Settings; these preferences affect
presentation only and do not alter task data.

**Independent Test**: Change each preference, verify the display updates, reload the app, and
verify the selected preferences remain in effect.

**Acceptance Scenarios**:

1. **Given** the user opens Settings, **When** the user selects a date format,
   **Then** dates throughout the dashboard, task list, and reports use that format.
2. **Given** the user opens Settings, **When** the user selects Light, Dark, or System theme,
   **Then** the app appearance changes to the selected theme.
3. **Given** a user preference has been saved, **When** the user reloads the app,
   **Then** the selected date format and theme remain in effect.
4. **Given** the user has not changed Settings, **When** the app is opened,
   **Then** it uses the Light theme and the date format shown in the workbook design
   (for example, "Dec 22, 2026").

### Edge Cases

- When a task title reaches 150 characters, the system accepts it and does not silently truncate
  it.
- When a title contains only whitespace, the system rejects it as blank.
- When a description reaches 500 characters, the system accepts it and does not silently
  truncate it.
- When an operation fails, the system preserves any entered form data and displays an actionable
  error.
- When a task's due date is not provided, the system displays no due date rather than a
  placeholder date.
- When the requested task is unavailable, the system displays an understandable not-found
  outcome.
- A task due today is not overdue; a Completed task is never counted as overdue.
- Tasks without a due date appear in the no-due-date report group and are never counted as
  overdue.
- Searching with no matches shows a clear no-results state; clearing the query restores the
  unfiltered list.
- CSV fields containing commas, quotes, or line breaks are escaped so each task remains one
  valid CSV record.
- A failed report export or settings save displays an actionable error and preserves the
  currently selected preference.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A user MUST provide a nonblank Title to create a Task. Status MUST default to
  Pending on the new-task form; Description and DueDate MAY be omitted.
- **FR-002**: System MUST assign every Task a unique integer TaskId; users MUST NOT provide or
  edit TaskId.
- **FR-003**: System MUST require a nonblank Title containing at most 150 characters.
- **FR-004**: System MUST allow an optional description containing at most 500 characters.
- **FR-005**: System MUST allow status only as Pending, In Progress, or Completed, and UI-02 MUST
  present exactly those three choices.
- **FR-006**: System MUST allow an optional due date stored as a date value.
- **FR-007**: UI-01 MUST provide a Task Dashboard and Task List with total, In Progress,
  Completed, and overdue summary counts, and a table with task title, description, status, due
  date, and Add/Edit/Delete actions.
- **FR-008**: UI-02 MUST provide the reusable Add/Edit Task view with the task list beside the
  form; the form MUST contain Title, Description, Status, DueDate, Save, and Cancel.
- **FR-009**: UI-03 MUST be a compact modal over the task list asking "Are you sure you want to
  delete this task?", identify the selected task by title, and provide separate Confirm Delete
  and Cancel actions; deletion MUST occur only after explicit confirmation.
- **FR-010**: System MUST allow an existing task to be updated by TaskId.
- **FR-011**: System MUST allow an existing task to be deleted by TaskId after confirmation.
- **FR-012**: System MUST reflect successful create, update, and delete operations in UI-01
  and UI-02 only after the operation succeeds.
- **FR-013**: System MUST prevent invalid task submissions and identify the affected field.
- **FR-014**: System MUST preserve saved data when a form operation is cancelled.
- **FR-015**: System MUST provide a clear, user-readable outcome when a task operation fails.
- **FR-016**: System MUST add three sample Tasks only when task storage is first initialized
  and MUST NOT restore them after a user deletes all Tasks.
- **FR-017**: The shared app navigation MUST provide Dashboard, Tasks, Reports, and Settings
  destinations; the active destination MUST be visibly identified.
- **FR-018**: UI-01 and UI-02 MUST provide case-insensitive search over task titles and
  descriptions and sorting by title, status, and due date.
- **FR-019**: The overdue count and overdue report MUST use the same rule: DueDate is earlier
  than the user's local current date and Status is not Completed.
- **FR-020**: Reports MUST provide an overdue-task view and a due-date-grouped view, with a
  separate group for tasks without a due date.
- **FR-021**: Reports MUST export the displayed report rows as a CSV with TaskId, Title,
  Description, Status, and DueDate columns.
- **FR-022**: Settings MUST let the user choose a date display format and Light, Dark, or System
  theme; date formats MUST include `MMM d, yyyy`, `MM/dd/yyyy`, and `yyyy-MM-dd`. Choices MUST
  persist across app reloads without modifying Task data, and System MUST follow the device's
  appearance preference.
- **FR-023**: The default date display format MUST match the workbook's "Dec 22, 2026" example,
  and the default theme MUST be Light.
- **FR-024**: UI screens MUST retain the workbook's visual hierarchy: persistent sidebar,
  top search/header area, summary cards on UI-01 and UI-02, clear status badges, compact table
  actions, and a side-by-side task form in UI-02. DueDate MUST be visibly optional.
- **FR-025**: Search and reports MUST NOT change saved Tasks; reports MUST derive their rows
  from Tasks, and date-format/theme preferences MUST affect presentation only.

### Key Entities *(include if feature involves data)*

- **Task**: The work item managed by the tracker. Includes TaskId, required Title, optional
  Description, Status, and optional DueDate.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a task-creation usability test with 20 participants, at least 19 can create
  a valid task successfully on their first attempt.
- **SC-002**: Users can view, add, edit, or delete a task in under one minute for each
  operation.
- **SC-003**: 100% of invalid title, description, status, and due-date submissions are blocked
  with visible field-level feedback.
- **SC-004**: 100% of confirmed deletions remove the task from the list and 100% of cancelled
  deletions preserve the task.
- **SC-005**: In a separate navigation usability test with 10 participants, at least 9 can
  identify the list, add/edit form, and delete confirmation steps without assistance.
- **SC-006**: Dashboard task counts and report rows match the saved Task data for all acceptance
  test cases, including overdue and no-due-date cases.
- **SC-007**: Every exported CSV contains all rows and the five specified Task columns from the
  selected report, with no malformed records.
- **SC-008**: Date-format and theme preferences remain selected after 100% of tested app reloads.

## Assumptions

- The feature is available to a single local user and does not require authentication.
- Search is limited to title and description; pagination and multiple task categories are
  outside the POC scope.
- The task statuses are Pending, In Progress, and Completed.
- Task operations use persistent storage so saved tasks remain available across sessions.
- UI-01 is the primary task management screen and entry point for UI-02 and UI-03.
- Reports are basic task-derived views, not advanced reporting or analytics.
- Date-format and theme preferences are presentation-only. The profile/avatar and bell in the
  visual reference are decorative only; authentication and notification behavior are not part
  of the POC.
- DueDate remains optional, following the workbook's Data_API definition despite the required
  marker in the UI-02 visual reference.
