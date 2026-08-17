# Personal Work & Life App — Product Requirements Document

## 1. Product goals and usage scenarios

### Goal

Create a private, desktop-first personal management app for one person. It brings work, personal planning, health, self-media creation, and entertainment into a single calm workspace, while keeping every record on the user's own computer.

### Core principles

- **Personal and private:** one user only; no account, sharing, or collaboration.
- **Local first:** works in Google Chrome on the user's computer without internet connectivity or cloud services.
- **Persistent:** data remains available after refreshing, closing Chrome, and restarting the computer.
- **Practical modules:** each area has tools designed for its actual workflow, not merely a renamed task list.
- **Focused overview:** the home page makes today actionable and surfaces only the most useful cross-area summaries.
- **Calm interface:** a minimal, spacious design with neutral colors and restrained accent colors.

### Primary usage scenarios

1. At the beginning of the day, the user reviews and adjusts today's time blocks, tasks, and quick memos from Home or Daily Plan.
2. During the day, the user records progress in work, fitness, diet, media production, consulting, or entertainment without leaving the app.
3. Once a week, the user reviews recurring routines, work status, health progress, and upcoming commitments.
4. When changing computers or protecting data, the user creates a backup file or restores a previous backup from the local data folder.

## 2. Overall page framework and navigation structure

### Application shell

- **Persistent left sidebar:** Home, Daily Plan, Self-Media, Development, Consulting, Fitness, Diet, Gaming & Entertainment, Data & Settings.
- **Top bar:** current date, global search, quick-add action, and local-data-folder connection/status.
- **Main workspace:** changes based on the selected section. Each module uses an overview, its primary working view, detail pages for records, and relevant history or summaries.

### Navigation map

```text
Home
├── Today overview
├── Quick memos
└── Cross-module summaries

Daily Plan
├── Today
├── Date / week view
├── Recurring weekly routines
└── Plan item details

Self-Media
├── Content overview
├── Ideas and content pipeline
├── Publishing calendar
└── Performance history

Development
├── Project overview
├── Project details
│   ├── Notes and links
│   └── Tasks and bugs
└── Project status history

Consulting
├── Client overview
├── Engagement details
│   ├── Meeting notes
│   ├── Deliverables
│   ├── Work time
│   └── Invoices and payments
└── Client history

Fitness
├── Workout plan
├── Workout log
└── Progress measurements

Diet
├── Meal plan
├── Food log
├── Calorie and macro targets
└── Weight history

Gaming & Entertainment
├── Library and backlog
├── Current activity
└── Ratings, reviews, and time history

Data & Settings
├── Local data folder
├── Backup and restore
├── Appearance
├── Categories and tags
└── Dashboard configuration
```

## 3. Home page content structure

Home is the daily command center. It prioritizes immediate action over detailed record management.

### Primary content

1. **Today's plan:** today's time-block schedule and flexible task checklist, including completion state and a route to the full Daily Plan page.
2. **Quick memos:** lightweight, immediately editable notes for reminders, thoughts, and temporary information.
3. **Active work summary:** current development projects, consulting engagements, their open tasks/bugs or deliverables, and key due dates where available.
4. **Health summary:** this week's workout completion, current fitness progress, diet target progress, and latest body-weight information.
5. **Self-media summary:** current content in progress, next publication items, and a concise performance snapshot.
6. **Entertainment summary:** current game/show/media item and selected upcoming backlog items.

### Home page behavior

- Items shown on Home link back to their source module for full management.
- Home may create a quick memo or add a plan item; detailed records remain owned by their module.
- The user can configure which summary cards appear and their order in Data & Settings.

## 4. Module purposes, essential data, and first-version operations

### Daily Plan

**Purpose:** plan and execute each day using both scheduled time blocks and flexible tasks.

**Essential data:** date, time blocks (start/end time, title, optional linked module record), flexible tasks (title, status, priority/notes), weekly recurrence rule, completion state.

**First-version operations:**

- Create, edit, reorder, complete, and remove time blocks and flexible tasks.
- View and work with today's plan and other selected dates.
- Create weekly recurring routines and apply them to relevant weeks.
- Link a plan item to a relevant work, fitness, media, consulting, diet, or entertainment record.

### Self-Media Development

**Purpose:** manage a content-production workflow from idea to publication and review its results.

**Essential data:** content title, idea/description, platform or content type, pipeline stage, target/published date, associated notes/assets links, performance metrics.

**First-version operations:**

- Capture and organize content ideas.
- Move content through the stages: Idea → Script → Record → Edit → Publish.
- Schedule content on a publishing calendar.
- Save manually entered performance metrics and review historical results.

### Development Work

**Purpose:** keep development projects, supporting context, tasks, and bugs organized.

**Essential data:** project name, status, description, notes, reference links, tasks/bugs, status, priority, due date where needed.

**First-version operations:**

- Create and maintain projects.
- Save project notes and useful links.
- Create, edit, prioritize, and update task and bug status within a project.
- Surface active items on Home and optionally place them on the Daily Plan.

### Consulting Work

**Purpose:** manage clients and engagements, deliver client work, track time, and monitor invoices/payments.

**Essential data:** client profile, engagement, meeting notes, deliverables, time entries, invoice records, payment status and amount.

**First-version operations:**

- Create and maintain client and engagement records.
- Record and organize meeting notes and deliverables.
- Start/add/edit work-time entries.
- Create invoices and update their payment status.
- Surface active engagements, outstanding deliverables, and relevant work on Home/Daily Plan.

### Fitness Plan

**Purpose:** plan workouts, record completed exercise sessions, and observe physical progress.

**Essential data:** weekly workout plan, workout/session date, exercise, sets, reps, weight, duration, progress measurement type/value/date.

**First-version operations:**

- Build and edit a weekly workout plan.
- Log completed workout sessions and exercise details.
- Record body weight and other measurements.
- Show weekly completion and progress summaries on Home.

### Diet Plan

**Purpose:** plan meals, log food intake, and track nutritional targets and body weight.

**Essential data:** meal plan, food-log entry, meal type, calories, protein, carbohydrates, fat, daily targets, body-weight entry.

**First-version operations:**

- Create meal plans and record food intake.
- Define calorie and macro targets.
- Calculate daily totals against targets from manually entered food data.
- Record and review body-weight history; show progress on Home.

### Gaming & Entertainment

**Purpose:** manage a personal backlog and keep a lightweight history of leisure activities.

**Essential data:** item title, medium/type, backlog status, current status, play/watch time, rating, short review, notes.

**First-version operations:**

- Add items to a personal library/backlog.
- Set status such as Backlog, Playing/Watching, or Completed.
- Log play/watch time.
- Add ratings, short reviews, and notes.
- Highlight current and selected upcoming items on Home.

### Data & Settings

**Purpose:** control the local storage location, protect and recover data, and personalize the workspace.

**Essential data:** chosen local data folder reference, backup metadata, appearance preference, category/tag definitions, home-card configuration.

**First-version operations:**

- Choose and reconnect the dedicated local data folder.
- Display clear folder-connection and save status.
- Create a full backup and restore a full backup.
- Choose light or dark appearance.
- Create, edit, and remove categories/tags.
- Select and arrange Home summary cards.

## 5. Relationship between Home, today's plan, and modules

```text
Each module owns its detailed records
        │
        ├── Records can be linked to a Daily Plan item
        │                 │
        │                 └── Today's items appear on Home
        │
        └── Module progress contributes a concise summary to Home

Home is an overview and quick-action surface;
it does not replace the detailed module workspaces.
```

- **Daily Plan is the central daily execution layer.** It holds time blocks, flexible tasks, and weekly recurring routines.
- **Modules are the source of truth for their domain data.** For example, workouts belong to Fitness and invoices belong to Consulting.
- **Home is a curated cross-module overview.** It displays today's Daily Plan and summarized information from each module, while linking users back to the relevant detail page.
- **Linked items preserve context.** A task or time block can point to a module record so the user can move directly between planning and the relevant work.

## 6. Local data files, backup, and recovery requirements

### Storage requirements

- The app runs locally in Google Chrome and must not require a server, login, cloud database, or internet connection.
- On first use, the user selects one dedicated folder on their computer for the app's data.
- All application data is stored in that selected folder as local files, in a documented, recoverable format.
- Saving must occur after relevant changes so information remains after refresh, Chrome restart, and computer restart.
- The interface must visibly indicate whether the local data folder is connected and whether the most recent save succeeded.
- The user must be able to reconnect the data folder if Chrome asks for permission again.

### Backup and recovery requirements

- The user can create a full manual backup of all app data.
- The user can restore app data from a previously created backup.
- Restore must clearly warn that it replaces the currently loaded data and require confirmation before proceeding.
- The backup/recovery flow must be understandable without technical knowledge.

## 7. Features that must be completed in the first version

- Local-only Chrome app behavior with persistent, folder-based data storage.
- Folder selection/reconnection, save status, full backup, and full restore.
- Minimal calm UI, persistent navigation, top bar, and configurable Home layout.
- Home dashboard with today's plan, quick memos, and meaningful module summaries.
- Daily Plan with time blocks, flexible tasks, and weekly recurring routines.
- Full first-version workflows described above for Self-Media, Development, Consulting, Fitness, Diet, Gaming & Entertainment, and Data & Settings.
- Cross-linking between appropriate module records and Daily Plan items.
- Basic search across relevant personal records.
- Light/dark appearance and user-defined categories/tags.

## 8. Features not included in the first version

- User accounts, sign-in, permissions, multi-user support, sharing, or collaboration.
- Internet connectivity, cloud syncing, cloud database, deployment, or a mobile version.
- Integrations with external calendars, email, social-media platforms, payment processors, wearable devices, games, or nutrition databases.
- Automatic online collection of self-media analytics, nutrition data, or other third-party information.
- Push notifications, email alerts, or external reminders.
- Automatic bank/payment reconciliation or payment processing.
- Advanced analytics, forecasting, complex financial reporting, or automatic data import.

## 9. Design phase scope (before implementation)

Before any code or project setup, design work will define:

1. Page-by-page wireframes for Home and every module's main working views.
2. Record detail views and key create/edit flows.
3. The minimal, calm visual system: typography, spacing, color tokens, cards, forms, tables, status indicators, and empty states.
4. Navigation behavior, quick-add behavior, search behavior, and module-to-Daily-Plan linking.
5. Local-data setup, backup, restore, and recovery screens.

