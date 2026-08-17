# Personal Work & Life App — Development Plan

This plan implements the approved [PRD](./PRD.md) as a local-only Google Chrome application. It is structured so each milestone can be implemented and verified independently.

## 1. Technical decisions

| Area | Decision | Reason |
| --- | --- | --- |
| Application | React + TypeScript + Vite | A maintainable single-page application with fast local development. |
| UI | Tailwind CSS plus local components | Supports the requested minimal, calm visual system. |
| Routing | React Router | Provides stable module and record-detail pages. |
| Validation | Zod | Validates imported, restored, and saved local data. |
| Browser storage | Chrome File System Access API, with IndexedDB for the folder permission handle | Keeps records as files in the selected folder while allowing Chrome to remember the folder when possible. |
| On-disk format | Versioned JSON files | Easy to back up, inspect, and restore without a database or server. |
| Charts | Local chart library or lightweight SVG | Shows trends without online services. |
| Testing | Vitest, React Testing Library, and Playwright | Covers data logic, UI flows, and browser behavior. |

### Local runtime model

- The app is launched on the same computer through a local Vite server. It is not deployed and makes no network requests.
- It must run from `localhost`, rather than from a double-clicked HTML file, because Chrome's File System Access API needs a secure local context.
- On first launch, the user selects a data folder using Chrome's folder picker.
- The selected directory handle is kept in IndexedDB only to request permission again later. Product records remain JSON files in the selected folder.
- If Chrome does not retain permission after a restart, the app shows **Reconnect data folder**. It never deletes data.

## 2. Target repository layout

```text
my app/
├── PRD.md
├── DEVELOPMENT_PLAN.md
├── package.json
├── vite.config.ts
├── src/
│   ├── app/                 # shell, routes, providers
│   ├── components/          # shared UI
│   ├── features/            # module-specific views and logic
│   │   ├── home/
│   │   ├── daily-plan/
│   │   ├── self-media/
│   │   ├── development/
│   │   ├── consulting/
│   │   ├── fitness/
│   │   ├── diet/
│   │   ├── entertainment/
│   │   └── settings/
│   ├── lib/                 # IDs, dates, calculations
│   ├── storage/             # file access, IndexedDB, migrations, backup
│   ├── types/               # schemas and contracts
│   └── styles/
├── tests/
└── e2e/
```

## 3. Data model and file strategy

### Dedicated data folder

```text
Personal Work & Life Data/
├── manifest.json
├── settings.json
├── quick-memos.json
├── daily-plan.json
├── self-media.json
├── development.json
├── consulting.json
├── fitness.json
├── diet.json
├── entertainment.json
└── backups/
    └── personal-work-life-backup-YYYY-MM-DD-HHmmss.json
```

### File responsibilities

- `manifest.json`: format version, app version, creation timestamp, and latest save timestamp.
- `settings.json`: appearance, Home-card order/visibility, categories, tags, and UI preferences.
- Each domain file holds all data for that module. This preserves a simple, inspectable, recoverable storage format.
- `backups/` holds complete export snapshots and is created if missing.

### Key entities

| Module | Entities |
| --- | --- |
| Daily Plan | plan day, time block, flexible task, weekly recurrence rule, module reference |
| Self-Media | content item, pipeline stage, publishing entry, performance snapshot |
| Development | project, note, reference link, task, bug |
| Consulting | client, engagement, meeting note, deliverable, time entry, invoice |
| Fitness | workout template, planned workout, workout session, exercise set, measurement |
| Diet | meal plan entry, food-log entry, nutrition target, body-weight record |
| Entertainment | library item, activity-time entry, rating/review |
| Home/Settings | quick memo, Home-card configuration, tags, categories, appearance settings |

Every primary record has an ID, ISO `createdAt` and `updatedAt` timestamps, optional tags/notes, and an optional archive state.

A Daily Plan item may contain one optional link:

```ts
linkedRecord?: {
  module: 'selfMedia' | 'development' | 'consulting' | 'fitness' | 'diet' | 'entertainment'
  recordId: string
}
```

Modules remain the source of truth. If a referenced record is deleted, the plan item remains and is clearly marked as an unavailable link until changed.

### Save, validation, and migration rules

1. Load files and validate them using versioned Zod schemas.
2. Migrate an older valid format in memory, then write it only after validation succeeds.
3. Save the affected module file after each successful mutation and then update `manifest.json`.
4. Queue saves so file writes cannot overlap; show `Saving`, `Saved`, or `Save failed` in the top bar.
5. Never overwrite unreadable/invalid data. Instead, show a recovery view naming the affected file and offering backup/restore guidance.

## 4. Implementation milestones

### Milestone 0 — Repository and local tooling

**Tasks**

1. Initialize a Vite React TypeScript project in this workspace.
2. Add strict TypeScript, ESLint, Prettier, Vitest, Testing Library, and Playwright.
3. Add `dev`, `build`, `lint`, `test`, `test:e2e`, and `check` scripts; `check` runs lint, tests, and build.
4. Enforce a no-network policy: no API client, remote fonts/assets, analytics, or external dependencies at runtime.
5. Write local startup and test instructions in `README.md`.

**Acceptance checks**

- `npm run check` succeeds.
- `npm run dev` opens the app on localhost in Chrome.
- Browser developer tools show no application-initiated network requests.

### Milestone 1 — Design system and application shell

**Tasks**

1. Define tokens for neutral backgrounds, typography, spacing, status colors, shadows, and light/dark mode.
2. Build the persistent left sidebar, top bar, main workspace, page headings, and all primary routes.
3. Build shared components: buttons, inputs, selects, modal, confirmation dialog, cards, tables, tabs, badges, progress indicators, empty states, toasts, date picker, and search field.
4. Add accessible labels, keyboard focus, semantic landmarks, and explicit save/error states.

**Acceptance checks**

- Every PRD navigation destination is reachable through the sidebar.
- Light and dark themes have readable contrast.
- The layout works at common desktop widths, including 1280 px.

### Milestone 2 — Local folder storage, backup, and recovery

**Tasks**

1. Build the first-run folder-selection screen and require folder approval before data creation.
2. Create the planned JSON files and folder layout.
3. Build the file repository, IndexedDB directory-handle persistence, permission checks, load validation, save queue, and top-bar save status.
4. Implement reconnect-folder flow for lost permission or a missing folder.
5. Create full timestamped backup snapshots in `backups/`.
6. Build restore: choose backup, validate it, preview metadata, confirm replacement, write data, reload application state.
7. Build save-failure and invalid-data recovery screens.

**Acceptance checks**

- A memo survives refresh, Chrome close/reopen, and a computer restart (manual test).
- The selected folder's JSON file contains the new memo.
- A backup restores data after a deliberate change.
- Denied permission never creates a second data location or discards data.

### Milestone 3 — Shared operations and Daily Plan

**Tasks**

1. Add shared create/edit/archive/delete confirmations, tags/categories, date utilities, and global-search indexing.
2. Build Daily Plan's Today, date, and week views.
3. Build time blocks with start/end validation and an overlap warning.
4. Build flexible tasks with priority, notes, completion, reordering, and deletion.
5. Build weekly recurrence and safe materialization into a selected week without duplicate generated items.
6. Add module-link selection and deep linking.

**Acceptance checks**

- A user can create both scheduled blocks and flexible tasks.
- A weekly routine appears in the intended week exactly once.
- Completion persists after reopening.
- Linked plan items navigate to their owning record.

### Milestone 4 — Home dashboard and quick memos

**Tasks**

1. Build quick memos: create, inline edit, pin/unpin, archive/delete, persistence.
2. Render today's schedule and task cards from Daily Plan data.
3. Create selectors/cards for active Development projects, Consulting engagements, Fitness weekly completion, Diet target progress/latest weight, Self-Media pipeline/upcoming publications, and Entertainment current/upcoming items.
4. Add configurable Home-card visibility and order in Settings.
5. Add quick actions for a memo and a Daily Plan item.

**Acceptance checks**

- All six PRD Home content groups appear when their data exists.
- Every card opens the correct module or record.
- Card visibility and ordering persist after relaunch.

### Milestone 5 — Development and Consulting work

**Tasks**

1. Build Development project list/detail, notes, links, tasks, bugs, statuses, priorities, and due dates.
2. Build Consulting clients, engagements, meeting notes, deliverables, manual time entries, invoices, and payment statuses.
3. Add active/open/overdue/unpaid filters where applicable.
4. Add Daily Plan linking and Home summaries for both modules.

**Acceptance checks**

- Project notes, links, tasks, and bugs retain distinct data/statuses.
- An engagement can hold meeting notes, deliverables, time entries, and invoices.
- Home summaries update after changes.

### Milestone 6 — Self-Media Development

**Tasks**

1. Build content list/detail, filters, notes, and asset-link fields.
2. Build the pipeline: Idea → Script → Record → Edit → Publish.
3. Build calendar/list views for target and publication dates.
4. Add manually entered performance snapshots and simple historical trend views.
5. Add Home summaries and Daily Plan links.

**Acceptance checks**

- A content item moves through every pipeline stage.
- Published items retain target and actual publication dates.
- Performance history persists and is editable.

### Milestone 7 — Fitness and Diet

**Tasks**

1. Build weekly workout templates/plans and completed-workout logs.
2. Log exercises, sets, reps, weight, and duration.
3. Build measurement history, including body weight and user-defined measurement types.
4. Build meal plans, manual food logs, calorie/macro targets, and daily aggregate calculations.
5. Reuse one body-weight record source across all health displays.
6. Add Home health summaries and local trend charts.

**Acceptance checks**

- Completed workouts affect the correct weekly completion percentage.
- Daily calories, protein, carbohydrates, and fat totals are correct.
- Latest weight and target progress agree between module pages and Home.

### Milestone 8 — Gaming & Entertainment

**Tasks**

1. Build library/backlog with type and status filters.
2. Build item detail with current status, notes, rating, short review, and time entries.
3. Add current/selected upcoming items to Home.
4. Add Daily Plan links.

**Acceptance checks**

- Items move between Backlog, Playing/Watching, and Completed.
- Time entries aggregate correctly.
- Ratings/reviews persist after relaunch.

### Milestone 9 — Settings, search, and release hardening

**Tasks**

1. Complete data-folder status/reconnect, backup, restore, themes, tags/categories, and Home-card configuration.
2. Complete global search across primary records and navigation to results.
3. Add empty, loading, permission-denied, validation-error, and save-failure states.
4. Verify keyboard navigation and destructive-action confirmation.
5. Add a development-only sample-data generator; never write samples automatically into a user folder.
6. Run regression, local persistence, backup/restore, offline, and visual tests.
7. Write user documentation for startup, folder connection, backup, restore, and troubleshooting.

**Acceptance checks**

- Every item from PRD section 7 has an acceptance test.
- `npm run check` and the end-to-end suite succeed.
- The installed local app runs offline.
- No excluded PRD feature has become a dependency.

## 5. Repeatable feature sequence

For each module feature, follow this order:

1. Define TypeScript types and Zod schema.
2. Add repository read/write and migration coverage.
3. Add pure selectors/calculations with unit tests.
4. Build list/overview and empty state.
5. Build create/edit/detail UI.
6. Connect Home summaries and Daily Plan links as specified.
7. Add integration/end-to-end coverage.
8. Verify refresh/relaunch persistence in Chrome.

## 6. Test plan

### Unit tests

- Schema validation, migrations, file-name mapping, and queued saving.
- Daily Plan recurrence/date/time validation.
- Fitness completion and measurement calculations.
- Diet calorie/macro totals and targets.
- Consulting time, invoice, and payment calculations.
- Home summary selectors and card ordering.

### Integration tests

- Create/edit/delete writes only the expected module file.
- Module references resolve correctly from Daily Plan.
- Deleted references become recoverable unavailable links.
- Backup validation and restore replacement occur only after confirmation.
- Themes, tags, and Home layout survive reload.

### Chrome end-to-end scenarios

1. First run: choose folder, initialize files, create memo, reload, confirm persistence.
2. Daily routine: create a time block/task, complete it, close/reopen Chrome, confirm state.
3. Cross-module: create a Development task, link it to today, navigate from Home to detail.
4. Health: log workout and meal; confirm Home summary updates.
5. Recovery: create backup, change data, restore backup, confirm original data returns.
6. Permission loss: deny folder access; confirm reconnect guidance appears and nothing is deleted.

## 7. Definition of done

Version 1 is complete only when:

- Every feature in PRD section 7 is implemented and tested.
- The selected folder contains valid manifest, settings, module files, and recoverable backups.
- Chrome persistence, backup, restore, and permission-reconnect tests pass manually.
- The app makes no internet requests and contains no account, cloud, deployment, mobile, sync, or collaboration behavior.
- Visual review confirms a minimal, calm desktop experience.
- The documentation lets a non-technical user run, back up, and recover the app.

## 8. Explicitly deferred work

Do not add these to version 1:

- Login, sharing, collaboration, cloud sync/storage, deployment, or multi-device support.
- Mobile apps/layouts and notifications.
- Calendar, social-media, wearable, gaming, nutrition, email, or payment integrations.
- Automated external analytics/data imports.
- Payment processing, bank reconciliation, advanced reporting, or forecasting.

