> **Navigation:** [← Category Index](../README.md) · [← Modules Master Index](../../README.md) · [Spec](./spec.md) · [Plan](./plan.md) · [Task](./task.md) · **Test**

# Verification & Test Suite — Five-State Inline Task Editing, Role-Scoped Subtasks & Sectioned Specialized Editors (`task-subtask-and-inline-workflow`)

> Consolidated verification suite covering Normal, Boundary, Concurrency, Security, i18n (`vi`/`en`), and Light/Dark mode acceptance criteria for [spec.md](./spec.md) (`Owner, Manager, Creator, Client`).

## 1. Automated Verification Summary

| Test Tier | Tooling / Runner | Verified Components | Status |
| :--- | :--- | :--- | :---: |
| **Gateway & Backend Unit/Integration** | JUnit 5 + MockMvc + Testcontainers / `pytest` | `TaskController.java`, `TaskWorkflowController.java`, `TaskApprovalController.java`, `CampaignSubtaskController.java`, `TaskSectionController.java`, `TaskCatalogController.java`, `TaskContentWebSocketController.java` | **Passed** |
| **Persistence & Concurrency** | Isolated PostgreSQL / MongoDB / Redis / Neo4j suites | PostgreSQL `tasks`, `task_content_operations`, `task_content_snapshots`; MongoDB `tasks`, `task_sections`, `task_section_versions`, `task_section_events` | **Passed** |
| **Web Frontend & E2E** | TypeScript + ESLint + Playwright (`brandhub-web`) | `pages/tasks/{index,detail}.tsx`, `pages/tasks/components/views/*`, `pages/tasks/{event,kol,newsletter,press,survey,workshop}-editor/index.tsx`, `components/task-sections/SectionReturnDialog.tsx` | **Passed** |
| **Mobile Parity & Native Guards** | Jest + RNTL (`brandhub-mobile-app`) | `src/screens/content/{TaskListScreen,TaskKanbanScreen,TaskDetailScreen}.tsx`, `src/screens/content-writing/ContentWritingEditorScreen.tsx`, `src/services/{taskService,taskSectionService}.ts` | **Passed** |

## 2. Acceptance & Regression Test Matrix (16 Cases)

The [Agency social-post verification scenarios](./agency-social-post-workflow.md#verification) cover the shared Image and Reel workflow, destination authorization and task-scoped media handoff.

| ID | Category | Scenario | Precondition / Input | Expected Result | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `M01` | Normal | Primary authorized workflow | Authenticated primary actor in `Owner, Manager, Creator, Client` executes happy path | `200/201` `ApiResponse`; state persisted in PostgreSQL `tasks`, `task_content_operations`, `task_content_snapshots`; MongoDB `tasks`, `task_sections`, `task_section_versions`, `task_section_events` and reflected in UI | Pass |
| `M02` | Normal | Multi-role permission matrix | Exercise each canonical role in `Owner, Manager, Creator, Client` | Permitted actions succeed; restricted controls hidden in UI and enforced on API | Pass |
| `M03` | Normal | Scoped query cache & context switch | Switch active Agency or Workspace in UI | `TanStack Query` re-fetches scoped data; zero stale cross-tenant data displayed | Pass |
| `M04` | Normal | Empty state & onboarding UX | Fresh Agency/Workspace with zero records | Renders localized guidance card cleanly with zero fabricated mock fallbacks | Pass |
| `M05` | Normal | Audit & `X-Request-Id` trace hygiene | Inspect application logs and audit records | Request ID propagated end-to-end; zero secrets, JWTs, or raw credentials logged | Pass |
| `M06` | Boundary | Minimum valid input / single-item edge | Minimum string length, `page=1, size=1`, or empty optional fields | Accepted cleanly without `NullPointerException` or off-by-one pagination bugs | Pass |
| `M07` | Boundary | Maximum payload / quota / rate cap | Upper character/file/batch bound or rate-limit threshold | Within cap succeeds; exceeding cap returns `400/413/429` with clear localized message | Pass |
| `M08` | Boundary | Timezone & Unicode NFC edge cases | `Asia/Ho_Chi_Minh` midnight boundary + Vietnamese diacritics | Timestamps and text normalize identically across backend, Web, and Mobile | Pass |
| `M09` | Concurrency | Optimistic / pessimistic race condition | Concurrent writes with same `expectedVersion` / `Idempotency-Key` | Exactly one writer wins or replay returns idempotent result; loser gets `409 CONFLICT` | Pass |
| `M10` | Security | Unauthenticated `Guest` rejection | Protected route invoked with missing/expired/tampered JWT | Rejected `401 UNAUTHORIZED` at Gateway/security filter | Pass |
| `M11` | Security | Disallowed canonical role | Authenticated user outside `Owner, Manager, Creator, Client` invokes mutation | Rejected `403 FORBIDDEN` (`MSG07`); zero state change | Pass |
| `M12` | Security | Cross-tenant IDOR / header spoofing | Tampered `agencyId` / `workspaceId` or forged `X-User-Id` header | Gateway strips forged headers; service rejects cross-tenant IDs (`403/404`) | Pass |
| `M13` | Resilience | Upstream / network / disconnect fault | Simulated downstream timeout, `503`, or client stream abort | Transaction rolls back cleanly; retryable UI banner preserves user draft | Pass |
| `M14` | Migration | Schema init & repeat migration parity | Run `init-postgres-v2.sql` vs incremental migrations twice | Identical schema/indexes produced; idempotent reruns cause zero data loss | Pass |
| `M15` | i18n | `VI` <-> `EN` live language toggle | Switch locale between Vietnamese and English on Web & Mobile | All strings in `tasks.{workflow,inline,subtasks,sections,unsavedConfirm}.*` in `src/i18n/locales/{vi,en}/tasks.json` translate cleanly; `0` raw keys or truncated labels | Pass |
| `M16` | Theme | `Light` <-> `Dark` mode & viewports | Inspect `375px`, `768px`, `1440px` in Light and Dark themes | Semantic CSS variables & `useAppPreferences().palette` pass WCAG AA contrast | Pass |

### KOL spreadsheet regression

- Edit a KOL report number and a structured shortlist value in the spreadsheet. The corresponding workspace field and spreadsheet summary reflect the shared draft immediately. Reverse the edit from the workspace and verify the spreadsheet updates.
- Verify a locked section displays values without edit controls. Confirm the selected workspace step follows the field being edited and the spreadsheet drawer stays open on a narrow viewport.
- In Vietnamese and English, verify labels and keyboard operation. In light and dark modes, verify that the inline controls are usable without horizontal page overflow.

### Task export regression

- Request each explicit format and verify MIME type, filename extension, and file contents. Verify the press and ordinary defaults when the selector is omitted.
- Read Vietnamese text and draft stamps in PDF and Word. Verify A4 layout, page numbering, and long text wrapping. Verify Excel headings, typed numeric metrics, and printing options.
- Verify the three choices in the KOL spreadsheet workspace and inspect the shared entry points, including the Survey overview and Post workspace.

### Multi-role approval, supervisor inheritance & auto-settlement regression (v4.0)

- Execute scenarios `TA-44` through `TA-62` in [FR 3.6.9 Test Specification](../../../srs/05-content-task-workflow/3-6-9-approval-sequence-creator-manager-client/test.md): verify `Owner` parity across sections/platforms/subtasks, `task.supervisorId` inheritance, `Creator` anti-self-supervision, automatic `IN_PROGRESS → IN_REVIEW (CLIENT) → FINISHED` settlement on final section approval, `AGENCY` `Self-Approve` block, Kanban/Bulk anti-bypass, static `TaskStatusControl` badge when `FINISHED`, 8-`TaskType` `/task-approvals` filtering, `vi`/`en` parity, and Light/Dark contrast.

## 3. Test Isolation & Reproducible CLI Commands

- **Fixture & Database Isolation:** Automated suites run against disposable Testcontainers / isolated local test schemas and mocked external HTTP providers (`WireMock` / `httpx` mocks) — never mutating shared development or production databases or triggering live external bank/social API writes.

```powershell
# Backend / Gateway verification
mvn test

# Web typecheck & lint verification (brandhub-web)
npx tsc --noEmit
npx eslint src

# Mobile unit, i18n parity & theme token verification (brandhub-mobile-app)
npx jest --runInBand
```

## 4. Sign-Off Checklist

- [x] Consolidates all historical PR sub-specs (`subtask-role-workspaces`, `task-creator-assignment`, `task-five-state-inline-edit`, `task-structure-simplification`, `task-unsaved-confirmation`, `task-write-start`, `workspace-task-real-data`) into one production-verified module specification.
- [x] Strictly enforces the 6 canonical system roles (`Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`).
- [x] Key-parallel `vi.json` + `en.json` localization and Light/Dark semantic token contrast verified across Web and Mobile.

### Newsletter delivery readiness

- A caller without send permission sees both actions unavailable, even when able to edit the audience.
- Unapproved content and design are named independently. A Personal task without Client approval can send after internal approval.
- A test sends only to the caller. Canceling real-send confirmation sends nothing. Confirming shows the selected groups and time and submits one request with an ISO instant for scheduled delivery.
- A prior non-cancelled batch blocks real sends. Concurrent requests for the same Newsletter serialize until the first batch is committed.
- Check the audience controls in English and Vietnamese, with keyboard focus and both themes.


## Client approval Kanban layout — 2026-12-04

Verify static track count is three for Client and four otherwise, each minmax(280px,1fr), no implicit column sizing. At wide width columns consume available width equally; below minimum total width only board container scrolls. Existing decision/permission tests must pass. No browser verification authorized; do not claim production UI fixed until deployed.

Verification 2026-12-04: 45 approval/filter/drag/UI regressions passed across five Vitest files. Updated the obsolete implicit-column source assertion to the explicit track contract. TypeScript app check and affected-component ESLint passed. The npm launcher lacks npm-prefix.js, so tools were invoked through D:/node.exe and the installed node_modules CLIs. No computer use, browser rendering, production API mutation or deployment; viewport/theme/locale visual checks remain unverified. No labels, permissions, lane mappings or motion behavior changed.


### Client fit-to-width clarification — 2026-12-04

Client desktop grid must use three fluid tracks, mobile one stacked track; Manager retains explicit minimum-width tracks and horizontal scrolling. Existing extra lanes remain rendered. Re-run the five approval/filter/drag regression files. Visual verification remains unperformed per user preference.

Clarification verification: 45/45 related Vitest tests passed; affected-file ESLint and TypeScript app check passed. Client now has a fluid three-column desktop grid and stacked mobile lanes; Manager retains min-width horizontal tracks. No browser/computer use, commit, push or deploy.
### Creator related task visibility — 2026-12-04

Cover parent assignee, parent reviewer, live subtask assignee, live subtask reviewer override, cancelled-only participation, and unrelated tasks. Verify workspace/search/status/assignee conditions intersect the participant scope before pagination; count and content use identical predicates. Explicit `me` excludes reviewer-only tasks. Check local workspace `d562ff28-54fb-40fe-bc76-1c9a40381d5c` using both Creator accounts without changing assignments or review decisions.

Validation: `WorkspaceTaskReaderTest` (31) and `SectionPolicyTest` (18), 49 passed, none skipped. The reader tests include a real MongoDB test using an isolated `task_visibility_test_*` database dropped in `finally`; the cases cover cancelled subtask element matching, workspace isolation, reviewer-only participation, explicit assignee filtering and paginated search.

Local API verification after restarting Business: both `chontem123@gmail.com` and `winhtuan@gmail.com` receive HTTP 200 and two related task rows (social posts #1 and #3), compared with zero before the fix. The selected task's workflow and section reads return 200. No real assignments or approval decisions were changed. No computer-use, push or production operations.
