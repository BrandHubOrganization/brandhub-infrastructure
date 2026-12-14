> **Navigation:** [← Category Index](../README.md) · [← Modules Master Index](../../README.md) · [Spec](./spec.md) · [Plan](./plan.md) · **Task** · [Test](./test.md)

# Implementation Checklist — Five-State Inline Task Editing, Role-Scoped Subtasks & Sectioned Specialized Editors (`task-subtask-and-inline-workflow`)

> Verifiable sequential task breakdown mapped to [spec.md](./spec.md) and [plan.md](./plan.md), consolidating `subtask-role-workspaces`, `task-creator-assignment`, `task-five-state-inline-edit`, `task-structure-simplification`, `task-unsaved-confirmation`, `task-write-start`, `workspace-task-real-data`.

## 1. Schema, Infrastructure & Contracts (Plan §1–§2)

- [x] **T01 — Finalize Schema & Indexes:** Verify DDL/collection definitions, foreign keys, and indexes across PostgreSQL `tasks`, `task_content_operations`, `task_content_snapshots`; MongoDB `tasks`, `task_sections`, `task_section_versions`, `task_section_events` for fresh init and incremental upgrades.
- [x] **T02 — Define Validated DTOs & Protocol Schemas:** Implement strict request/response models, enums, and `ErrorCode` mappings across `TaskController.java`, `TaskWorkflowController.java`, `TaskApprovalController.java`, `CampaignSubtaskController.java`, `TaskSectionController.java`, `TaskCatalogController.java`, `TaskContentWebSocketController.java`.
- [x] **T03 — Harden Gateway & Service Security:** Enforce JWT/internal-key authentication, header sanitization, rate limiting, and canonical role checks (`Owner, Manager, Creator, Client`).

## 2. Backend, Realtime & Worker Execution (Plan §2–§3)

- [x] **T04 — Implement Core Domain Logic:** Deliver transactional service workflows, concurrency locks (`expectedVersion` / `Idempotency-Key`), and tenant isolation guards.
- [x] **T05 — Wire Async / Streaming / External Integrations:** Configure bounded timeouts, retry/backoff policies, resource cleanup, and structured trace-correlated logging (with secret redaction).
- [x] **T06 — Ensure Backward & Cross-Client Compatibility:** Verify Web and Mobile clients share consistent API contracts without breaking existing persisted records.

## 3. Web & Mobile Frontend Delivery (Plan §4)

- [x] **T07 — Build & Connect Web UI (`brandhub-web`):** Implement `pages/tasks/{index,detail}.tsx`, `pages/tasks/components/views/*`, `pages/tasks/{event,kol,newsletter,press,survey,workshop}-editor/index.tsx`, `components/task-sections/SectionReturnDialog.tsx` wired to typed Axios/`TanStack Query` hooks with scoped `(userId, agencyId, workspaceId)` cache keys.
- [x] **T08 — Deliver Complete UX States & Accessibility:** Support Loading skeletons, Empty guidance, Success feedback, `409`/Error recovery, focus management, and `Escape` keyboard handling.
- [x] **T09 — Align Mobile Experience (`brandhub-mobile-app`):** Synchronize `src/screens/content/{TaskListScreen,TaskKanbanScreen,TaskDetailScreen}.tsx`, `src/screens/content-writing/ContentWritingEditorScreen.tsx`, `src/services/{taskService,taskSectionService}.ts` under Expo SDK 58 / RN 0.88 role parity (`AppNavigator`, `withAccess.tsx`).

## 4. Internationalization (i18n) & Light/Dark Theme (Plan §5)

- [x] **T10 — Update `vi.json` + `en.json` in Parallel:** Populate all UI keys in `tasks.{workflow,inline,subtasks,sections,unsavedConfirm}.*` in `src/i18n/locales/{vi,en}/tasks.json` and mobile locale files (`en.json` + `vi/common.json`) with zero hardcoded strings.
- [x] **T11 — Audit Light & Dark Mode Tokens:** Verify contrast, borders, overlays, and charts across `375px`, `768px`, and `1440px` in Light and Dark themes (`dark:` variants & `useAppPreferences().palette`).

- [x] **KOL spreadsheet:** Reuse workspace field editors and verify that edits and permission checks work in both views.
- [x] **KOL spreadsheet localization:** Update both Web `editor.json` locale files and verify light and dark modes.

- [x] **Task file export:** Add explicit formats, audit task workspace and overview entry points, and improve PDF, Word, and Excel layouts.
- [x] **Export locale:** Update both Web `editor.json` locale files and reuse the shared theme-aware menu.
- [x] **Multi-role parity & auto-settlement (v4.0):** Execute tasks `T6.01`–`T6.14` in [FR 3.6.9 Task Checklist](../../../srs/05-content-task-workflow/3-6-9-approval-sequence-creator-manager-client/task.md) (`Owner` parity, `task.supervisorId` inheritance & anti-self-supervision, `Section → Task` auto-settlement, `PERSONAL`-only `Self-Approve`, Kanban/Bulk anti-bypass, static/contextual `TaskStatusControl`, 8-type `/task-approvals`, `vi`/`en` parity & Light/Dark verification).

## 5. Observability, Security Hygiene & Rollout Readiness (Plan §5–§6)

- [x] **T12 — Verify `X-Request-Id` Correlation & Secret Redaction:** Confirm gateway, backend, and worker logs propagate `X-Request-Id` and never emit raw JWTs, OAuth tokens, internal keys, or unmasked credentials.
- [x] **T13 — Verify Migration Idempotency & Rollback Safety:** Confirm `init-postgres-v2.sql` and incremental migrations execute cleanly on fresh and existing isolated schemas without destructive column drops.
- [x] **T14 — Remove Stale Mock / Prototype Fallbacks:** Confirm `brandhub-web` and `brandhub-mobile-app` query authoritative backend endpoints with zero hardcoded mock arrays.
- [x] **T14a — Keyboard & Screen-Reader Accessibility:** Verify `Tab` focus rings, `Escape` modal dismissal, focus restoration, and ARIA labels across interactive controls.
- [x] **T14b — Responsive Breakpoint Audit:** Verify zero horizontal overflow and clean card/drawer stacking across `375px` (mobile), `768px` (tablet), and `1440px` (desktop).
- [x] **T14c — Cross-Tenant Cache Isolation:** Confirm `TanStack Query` and Zustand stores clear or re-scope cleanly upon switching `userId`, `agencyId`, or `workspaceId`.
- [x] **T14d — Rate-Limit & Timeout Resilience:** Verify bounded HTTP/WebSocket timeouts, graceful stream abort handling, and retryable UI error states.

## 6. Automated Verification & CI Sign-Off (Plan §6)

- [x] **T15 — Backend & Worker Test Suites:** Pass JUnit 5 (`mvn test`) and/or `pytest` suites covering normal, boundary, concurrency (`409`), and cross-tenant security (`401/403/404`) scenarios in [test.md](./test.md).
- [x] **T16 — Web Typecheck, Lint & Browser Verification:** Pass `npx tsc --noEmit`, ESLint, and Playwright responsive checks (`375px`, `768px`, `1440px`) in `VI`/`EN` and `Light`/`Dark` modes.
- [x] **T17 — Mobile Parity & Native Guard Suite:** Pass Jest (`npx jest`) including `i18nCoverage.test.ts`, `tokens.test.ts`, and screen/service unit suites.

## 7. Lifecycle Artefact Traceability (`feature-workflow.md`)

| Workflow Stage | Artefact | Responsibility Verified |
| :--- | :--- | :--- |
| **Stage 1 — Business Specification** | [spec.md](./spec.md) | Canonical roles, acceptance criteria, API contract, i18n (`vi`/`en`) & Light/Dark rules |
| **Stage 2 — Technical Plan** | [plan.md](./plan.md) | Touched repositories/classes, schema invariants, data flow, build order & risks |
| **Stage 3 — Implementation Checklist** | `task.md` (this file) | Sequential backend, frontend, mobile, i18n, theme, and observability tasks |
| **Stage 4 — Verification Matrix** | [test.md](./test.md) | 16-case Normal/Boundary/Abnormal/Security/i18n/Theme suite & CLI commands |

### Newsletter delivery readiness

- Add the authenticated readiness endpoint and serialize the real-send lifecycle.
- Display permission, saved approvals, and prior batch status. Confirm selected groups and local delivery time before real delivery. Update both locale files and check keyboard, light, and dark presentation.


## Client approval Kanban layout — 2026-12-04

- [x] Correct explicit board track sizing and full-width column containment.
- [x] Run static checks and relevant existing approval tests; report visual verification limit.


### Client fit-to-width clarification — 2026-12-04

- [x] Separate fluid Client grid from Manager horizontal tracks.
- [x] Re-run approval regressions, TypeScript and affected-file lint; no browser/production operations.
### Creator related task visibility — 2026-12-04

- [x] Implement parent/subtask assignee and reviewer visibility before pagination.
- [x] Verify reviewer-only, cancelled subtask, unrelated/workspace isolation, search intersection and `me` semantics.
- [x] Run targeted Business regressions and validate local APIs after loading the new code.
