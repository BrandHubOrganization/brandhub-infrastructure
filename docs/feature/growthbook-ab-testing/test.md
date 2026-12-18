# GrowthBook SDK A/B Testing & Behavioral Analytics — QA & Verification Matrix (`test.md`)

> **Version:** v2.0 — 100% Coverage Verification (**8 Macro Flows + 6 Canonical Roles + 115 Web Screens + Mobile Parity**)  
> **Reference:** [`spec.md`](./spec.md) · [`web-page-catalog.md`](./web-page-catalog.md) · [`plan.md`](./plan.md) · [`task.md`](./task.md)

---

## 1. Unit & Statistical Accuracy Tests (Backend — `brandhub-business-service`)

| Test ID | Target | Scenario & Expected Result |
| :--- | :--- | :--- |
| **UT-AB-01** | `GrowthBookFeaturePayloadService` | Only `RUNNING` and `ROLLED_OUT` experiments (`MICRO_PAGE` & `MACRO_FLOW`) are exported; `DRAFT` and `PAUSED` are excluded; `ROLLED_OUT` forces 100% weight to `winnerVariantKey`; `namespace` tuple is serialized properly. |
| **UT-AB-02** | `GrowthBookFeaturePayloadService` | Redis cache `ab:features:v1` hits on second `GET`; Admin `PATCH` / `POST rollout-winner` evicts cache immediately so next `GET` reflects new config. |
| **UT-AB-03** | `AbStatisticsEngine` | Known dataset (Control: `50/500 = 10%`, Treatment B: `85/500 = 17%`) produces `relativeLiftPct = +70.0%`, `pValue < 0.01`, `isSignificant = true`, and accurate 95% CI bounds. |
| **UT-AB-04** | `AbStatisticsEngine` (Peeking Gate) | Even with `pValue < 0.01`, if `uniqueUnits < minSampleSize` OR elapsed days `< minDurationDays`, `recommendationStatus` MUST remain `COLLECTING_DATA` (never premature `WINNER`). |
| **UT-AB-05** | `AbStatisticsEngine` (SRM Check) | Configured 50/50 split with observed `580` vs `420` units yields `srmPValue < 0.001` and `hasSrmWarning = true`. Observed `508` vs `492` yields `hasSrmWarning = false`. |
| **UT-AB-06** | `AbEventIngestionService` | Rejects batch > 50 events (`400`), strips raw UUIDs/emails from `pagePath` (`/workspaces/550e.../tasks/123` → `/workspaces/:id/tasks/:id`), drops bot UAs (`Googlebot`, `HeadlessChrome`), and marks `isQaOverride = true` when `X-AB-Override` header is present. |
| **UT-AB-07** | `AbRollupScheduler` | Idempotent aggregation: running rollup twice on the same window does not double-count `exposures`, `primary_conversions`, or `ab_flow_funnel_stats.reached_units`; excludes `isQaOverride = true` completely. |

---

## 2. Security, Privacy (Decree 13/2023) & Authorization Tests

| Test ID | Area | Verification Case |
| :--- | :--- | :--- |
| **SEC-AB-01** | Role Authorization | `Guest`, `Owner`, `Manager`, `Creator`, `Client` calling any `/api/v1/admin/experiments/**` endpoint receive `401` / `403`. Only `Admin` succeeds (`200`). |
| **SEC-AB-02** | Public Rate Limiting | Exceeding IP rate limit on `POST /api/v1/public/experiments/events/batch` through `brandhub-api-gateway` returns `429 Too Many Requests`. |
| **SEC-AB-03** | Decree 13/2023 Opt-Out (Web & Mobile) | User clicks *"Từ chối"* on `ConsentBanner` (Web) or `setAnalyticsConsent(false)` (Mobile) → `AbEventQueue` clears buffer and makes **0** network calls to `/events/batch`. |
| **SEC-AB-04** | PII Leak Prevention | Inspect MongoDB `ab_events` after full E2E session (login, task comment, chat, SePay checkout) → confirm 0 emails, 0 phone numbers, 0 JWT tokens, 0 free-text captions exist in any field. |

---

## 3. Client SDK Determinism, Resilience & Cross-Platform Tests (`brandhub-web` & `brandhub-mobile-app`)

| Test ID | Platform | Verification Case |
| :--- | :--- | :--- |
| **SDK-AB-01** | Web & Mobile | **Sticky Bucketing:** Same `userId` refreshing page 20 times, clearing sessionStorage, or logging in on both Web and Mobile receives the **exact same variant** for user-scoped experiments. |
| **SDK-AB-02** | Web & Mobile | **Workspace/Agency Cluster Consistency:** `Owner`, `Manager`, `Creator`, `Client` inside the same Workspace receive the exact same variant for `bucketingUnit = "workspace_id"` experiments (`pkg_builder_flow`, `approvals_inline_review`, `FLOW-04`, `FLOW-05`). |
| **SDK-AB-03** | Web & Mobile | **Namespace Mutual Exclusion:** A Micro Page experiment sharing `namespace_key = "ns_production"` with `FLOW-04` never assigns the same unit into both treatments simultaneously. |
| **SDK-AB-04** | Web & Mobile | **Fail-Safe / Timeout:** Mock `GET /api/v1/public/experiments/features` returning `500` or hanging > `300ms` → Page renders Control (`A`) smoothly with zero UI flicker, zero crash, and zero unhandled promise rejections. |
| **SDK-AB-05** | Web | **Global Trigger & Rage Click:** Clicking any `[data-ab-trigger]` button queues `ui_click` with active experiment map; clicking 4 times in 800ms queues 1 `friction` event with `frictionType: "rage_click"`. |
| **SDK-AB-06** | Web | **QA Override Isolation:** `Admin` enables `?ab_override=flow_04_content_production:treatment_b` → All pages in `FLOW-04` switch immediately to Treatment B, debug badge shows active override, and emitted events carry `isQaOverride: true`. |

---

## 4. Macro System Flow Attribution, 6-Role Matrix & 100% Route Coverage Tests

| Test ID | Area | Verification Case |
| :--- | :--- | :--- |
| **FLOW-AB-01** | `FLOW-01` Identity Stitching | `Guest` lands on `/` (assigned `flow_01_guest_activation = treatment_b` via `anon_id`) → registers → verifies OTP → completes onboarding → creates first Workspace (`user_id`). Confirm `identity_stitch` links `anon_id → user_id` and `ab_flow_funnel_stats` credits all 5 funnel steps to `treatment_b`. |
| **FLOW-AB-02** | `FLOW-02` → `FLOW-08` Continuity | Walk through each Macro Flow (`FLOW-02` SePay Monetization, `FLOW-03` Commercial Delivery, `FLOW-04` Production, `FLOW-05` Approval→Publish, `FLOW-06` Trend→Remix, `FLOW-07` Library↔Chat↔Mail, `FLOW-08` Admin Ops) → confirm consistent variant across every page in the chain and accurate step-by-step funnel counts in `GET /api/v1/admin/experiments/flows/{flowId}/funnel`. |
| **FLOW-AB-03** | 6-Role Behavior Matrix | Query `GET /api/v1/admin/experiments/behavior/roles` → confirm strictly the 6 canonical roles (`Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`) are returned (zero legacy role names), each with accurate top screens, triggers, and variant preference metrics. |
| **COV-AB-01** | **Automated 100% Route Parity (CI Gate)** | Vitest unit test parses `brandhub-web/src/routes/AppRoutes.tsx` (excluding pure layout/redirect/dev-example wrappers) and `brandhub-web/src/pages/admin/index.tsx` (`views` array) and asserts **98/98 route components** and **18/18 Admin sub-views** exist in `src/lib/experiments/experimentRegistry.ts` with valid `feature_key`, canonical `targetRoles`, and non-empty `triggers`. |

---

## 5. Production Sanity Check (Mandatory Before First Live Decision)

- [ ] **A/A Sanity Experiment (`exp_aa_sanity_check`, 7 days):** Run a live 50/50 experiment where Variant A and Variant B render identical UI on `WorkspaceDashboardPage`. Confirm traffic split within `48.5% – 51.5%` (`hasSrmWarning = false`) and `pValue > 0.05`.
- [ ] **Admin UI i18n & Theme Check:** Verify all **6 sub-tabs** of `Admin → A/B Testing` render cleanly in both **Vietnamese (`vi`)** and **English (`en`)** with zero missing keys (`i18nCoverage.test.ts` pass) and full **Light Mode / Dark Mode** contrast compliance.
- [ ] **Wave Regression:** Run `npm test` in `brandhub-web` and `brandhub-mobile-app` after each Wave (`3A`, `3B`, `3C`, `3D`, `Phase 4`) confirming 0 broken routes, forms, or role permissions.
