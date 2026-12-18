# GrowthBook SDK A/B Testing & Behavioral Analytics — Technical Implementation Plan (`plan.md`)

> **Version:** v2.0 — 100% Coverage (**8 Macro System Flows + 6 Canonical Role Matrices + 98 Route Components + 18 Admin Sub-Views = 115 Screens**)  
> **For agentic workers:** Follow [`task.md`](./task.md) sequentially using TDD and verify against [`test.md`](./test.md).  
> **Spec & Catalog:** [`spec.md`](./spec.md) · [`web-page-catalog.md`](./web-page-catalog.md)  
> **Architecture:** Self-hosted **GrowthBook SDK (`@growthbook/growthbook-react`)** on Web & Mobile backed by **Spring Boot (`brandhub-business-service`)** serving GrowthBook-compatible Feature JSON payloads from **PostgreSQL + Redis**, ingesting exposure/click/conversion/friction/flow-step events into **MongoDB**, aggregating statistical scorecards + multi-page flow funnels into **PostgreSQL**, and rendering a native **`Admin → A/B Testing`** console in `brandhub-web` (and summary card in `brandhub-mobile-app`).

---

## 1. Global Constraints & Review Focus

### Global Constraints
- **Canonical roles only:** `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`.
- **Two-layer experimentation:**
  1. **Macro System Flows (`FLOW-01` → `FLOW-08`)** share a single `experiment_key` and `namespace_key` across multiple pages so a user/workspace gets one cohesive A or B journey end-to-end.
  2. **Micro Page-Level Experiments (115 screens)** cover 100% of `brandhub-web/src/routes/AppRoutes.tsx` (98 interactive route components) + `brandhub-web/src/pages/admin/index.tsx` (18 existing Admin sub-views + 1 new `abTesting` view).
- **No external paid SaaS dependency:** GrowthBook runs in pure SDK + self-hosted JSON payload mode (`@growthbook/growthbook-react` v1.x) — **zero extra Docker containers**.
- **Database split rule (per ADR-002):**
  - **PostgreSQL:** Experiment definitions (`MICRO_PAGE` & `MACRO_FLOW`), variants, targeting rules, traffic allocation, daily stats, cross-page flow funnel stats, trigger stats, journey transitions, winner audit log.
  - **MongoDB:** High-volume append-only behavioral events (`ab_events`) with 90-day TTL index.
  - **Redis:** Cached GrowthBook Features JSON (`ab:features:v1`, TTL 60s, invalidated immediately on Admin mutation) + Rate limit counters.
- **Privacy (Decree 13/2023):** Respect `ConsentBanner` (Web) and `setAnalyticsConsent` (Mobile); never store raw emails, names, tokens, or unnormalized IDs in `pagePath`.
- **Resilience:** Client SDK evaluation timeout ≤ `300ms`; any network/server error silently falls back to Control (`A`) without blocking page render.

### Review Focus (6 Highest-Risk Failure Modes)
1. **Sample Ratio Mismatch (SRM) caused by bots or unauthenticated reload loops** → Deduplicate exposures by `(experimentKey, unitId)` in aggregation and filter known bot User-Agents on public ingest.
2. **Macro Flow vs Micro Page UI collision** → Any Micro Page experiment modifying the same surface as a `RUNNING` Macro Flow MUST share the same `namespace_key` so GrowthBook SDK enforces mutual exclusion automatically.
3. **Anonymous-to-Authenticated identity stitching (`FLOW-01`)** → On `RegisterPage` / `LoginPage` success, emit an `identity_stitch` event linking `anonymousId` → `userId` so `FLOW-01` (`Guest` → `Owner`/`Creator`) attributes `ws_created` back to the original `LandingPage` variant.
4. **Cross-device / Cross-role inconsistency** → Workspace-level experiments MUST hash on `workspaceId`; Agency-level experiments on `agencyId`; User-level on `userId` across both Web and Mobile.
5. **Consent opt-out leak & Admin QA pollution** → Opt-out drops `AbEventQueue` immediately; `Admin` `X-AB-Override` stamps `isQaOverride: true` and is strictly excluded (`isQaOverride: { $ne: true }`) from all rollups.
6. **Gateway route auth mismatch** → `GET /api/v1/public/experiments/features` and `POST /api/v1/public/experiments/events/batch` must work for BOTH `Guest` (no JWT, IP rate-limited) and authenticated users (optional JWT enrichment) without returning `401`.

---

## 2. System Architecture & Two-Layer Evaluation Flow

```mermaid
sequenceDiagram
    participant U as User (6 Canonical Roles)
    participant GB as GrowthBook SDK (@growthbook/growthbook-react)
    participant GW as brandhub-api-gateway
    participant BS as brandhub-business-service
    participant RD as Redis Cache
    participant PG as PostgreSQL
    participant MG as MongoDB

    U->>GB: App Bootstrap / Route Change (Any of 115 Screens)
    GB->>GW: GET /api/v1/public/experiments/features
    GW->>BS: Forward (Public + Optional JWT)
    BS->>RD: GET ab:features:v1
    alt Cache Miss
        BS->>PG: Load RUNNING Macro Flows (FLOW-01..08) & Micro Page Experiments
        BS->>RD: SET ab:features:v1 (TTL 60s)
    end
    BS-->>GB: GrowthBook Features JSON ({ features: {...} })
    GB->>U: Deterministic Variant (A/B) respecting Namespace Mutual Exclusion
    GB->>GB: trackingCallback → Queue exposure + GA4 + Clarity tag
    U->>GB: Click [data-ab-trigger] / Complete Flow Step / API Conversion
    GB->>GW: POST /api/v1/public/experiments/events/batch (every 5s / pagehide)
    GW->>BS: Forward (Rate-limited)
    BS->>MG: Bulk Insert into ab_events (TTL 90d)
    Note over BS,PG: Scheduled Job (every 5 min) aggregates ab_events → daily_stats, flow_funnel_stats, trigger_stats, journey_stats
```

---

## 3. Database & Storage Design

### 3.1. PostgreSQL Migration (`brandhub-infrastructure/database/migrations/2026-12-07-ab-testing-experiments.sql`)

```sql
CREATE TABLE IF NOT EXISTS ab_experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_key VARCHAR(120) NOT NULL UNIQUE,
    feature_key VARCHAR(120) NOT NULL UNIQUE,
    scope VARCHAR(24) NOT NULL DEFAULT 'MICRO_PAGE', -- MICRO_PAGE | MACRO_FLOW
    flow_id VARCHAR(24),                             -- FLOW-01 .. FLOW-08 (nullable for standalone micro)
    flow_steps TEXT[] NOT NULL DEFAULT '{}',         -- Ordered step event keys for MACRO_FLOW funnel
    attribution_window_days INT NOT NULL DEFAULT 7,  -- Cross-page conversion attribution window
    name VARCHAR(255) NOT NULL,
    hypothesis TEXT,
    module_group VARCHAR(64) NOT NULL,               -- D1_PUBLIC .. D12_ADMIN | MACRO_FLOW
    target_pages TEXT[] NOT NULL DEFAULT '{}',       -- e.g. {'/workspaces/:id/tasks/:id'}
    platform VARCHAR(16) NOT NULL DEFAULT 'ALL',     -- ALL, WEB, MOBILE
    bucketing_unit VARCHAR(32) NOT NULL DEFAULT 'user_id', -- anonymous_id, user_id, workspace_id, agency_id, token_hash
    target_roles TEXT[] NOT NULL DEFAULT '{}',       -- Canonical subset of Guest/Owner/Manager/Creator/Client/Admin
    target_plans TEXT[] NOT NULL DEFAULT '{}',       -- empty = all plans
    namespace_key VARCHAR(80),                       -- Mutual exclusion namespace (e.g. ns_production)
    namespace_range_start NUMERIC(5,4) DEFAULT 0,
    namespace_range_end NUMERIC(5,4) DEFAULT 1,
    traffic_coverage NUMERIC(5,4) NOT NULL DEFAULT 1.0000,
    status VARCHAR(24) NOT NULL DEFAULT 'DRAFT',     -- DRAFT, RUNNING, PAUSED, CONCLUDED, ROLLED_OUT
    primary_metric VARCHAR(120) NOT NULL,
    guardrail_metrics TEXT[] NOT NULL DEFAULT '{}',
    min_sample_size INT NOT NULL DEFAULT 300,
    min_duration_days INT NOT NULL DEFAULT 7,
    winner_variant_key VARCHAR(64),
    salt VARCHAR(64) NOT NULL,
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ab_experiment_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID NOT NULL REFERENCES ab_experiments(id) ON DELETE CASCADE,
    variant_key VARCHAR(64) NOT NULL,                -- control, treatment_b, treatment_c
    label VARCHAR(160) NOT NULL,
    is_control BOOLEAN NOT NULL DEFAULT FALSE,
    weight NUMERIC(5,4) NOT NULL DEFAULT 0.5000,
    payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (experiment_id, variant_key)
);

CREATE TABLE IF NOT EXISTS ab_experiment_daily_stats (
    stat_date DATE NOT NULL,
    experiment_key VARCHAR(120) NOT NULL,
    variant_key VARCHAR(64) NOT NULL,
    platform VARCHAR(16) NOT NULL DEFAULT 'ALL',
    role VARCHAR(24) NOT NULL DEFAULT 'ALL',
    exposures BIGINT NOT NULL DEFAULT 0,
    unique_units BIGINT NOT NULL DEFAULT 0,
    primary_conversions BIGINT NOT NULL DEFAULT 0,
    guardrail_triggers BIGINT NOT NULL DEFAULT 0,
    total_clicks BIGINT NOT NULL DEFAULT 0,
    rage_clicks BIGINT NOT NULL DEFAULT 0,
    back_bounces BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_date, experiment_key, variant_key, platform, role)
);

CREATE TABLE IF NOT EXISTS ab_flow_funnel_stats (
    stat_date DATE NOT NULL,
    flow_id VARCHAR(24) NOT NULL,                    -- FLOW-01 .. FLOW-08
    experiment_key VARCHAR(120) NOT NULL,
    variant_key VARCHAR(64) NOT NULL,
    step_index INT NOT NULL,                         -- 1..N ordered step
    step_key VARCHAR(120) NOT NULL,                  -- e.g. landing_cta, register_submit, otp_verified
    role VARCHAR(24) NOT NULL DEFAULT 'ALL',
    platform VARCHAR(16) NOT NULL DEFAULT 'ALL',
    reached_units BIGINT NOT NULL DEFAULT 0,
    median_time_from_start_ms BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_date, flow_id, experiment_key, variant_key, step_index, role, platform)
);

CREATE TABLE IF NOT EXISTS ab_trigger_daily_stats (
    stat_date DATE NOT NULL,
    trigger_id VARCHAR(160) NOT NULL,
    page_path VARCHAR(200) NOT NULL,
    platform VARCHAR(16) NOT NULL,
    role VARCHAR(24) NOT NULL,
    click_count BIGINT NOT NULL DEFAULT 0,
    unique_users BIGINT NOT NULL DEFAULT 0,
    rage_click_count BIGINT NOT NULL DEFAULT 0,
    post_click_conversions BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_date, trigger_id, page_path, platform, role)
);

CREATE TABLE IF NOT EXISTS ab_journey_daily_stats (
    stat_date DATE NOT NULL,
    from_path VARCHAR(200) NOT NULL,
    to_path VARCHAR(200) NOT NULL,
    platform VARCHAR(16) NOT NULL,
    role VARCHAR(24) NOT NULL,
    transition_count BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_date, from_path, to_path, platform, role)
);
```

### 3.2. MongoDB Raw Event Collection (`ab_events`)
- Collection: `ab_events` (TTL index `{ createdAt: 1 }` = 90 days / `7776000`s).
- Compound Indexes:
  - `{ processed: 1, createdAt: 1 }`
  - `{ experimentKey: 1, variantKey: 1, eventType: 1, createdAt: -1 }`
  - `{ flowId: 1, stepKey: 1, variantKey: 1, createdAt: -1 }`
  - `{ triggerId: 1, pagePath: 1, role: 1, createdAt: -1 }`
- Supported `eventType` values: `exposure | ui_click | conversion | flow_step | identity_stitch | friction | page_transition`.

---

## 4. API Contracts (`brandhub-api-gateway` & `brandhub-business-service`)

### 4.1. Public / Client Runtime Endpoints (No mandatory JWT; IP Rate-Limited)
1. **`GET /api/v1/public/experiments/features`**
   - Returns **exact GrowthBook SDK Feature Definition JSON** (`{ status: 200, features: { [featureKey]: { defaultValue, rules: [{ condition, coverage, hashAttribute, seed, variations, weights, namespace, key }] } }, dateUpdated }`).
   - Cached in Redis (`ab:features:v1`, TTL 60s), evicted immediately on Admin mutation.
2. **`POST /api/v1/public/experiments/events/batch`**
   - Accepts `{ events: AbEventInput[] }` (max 50 events/batch).
   - Validates allow-listed fields (rejects PII), normalizes `pagePath` (`:id`), filters bot UAs, bulk-inserts into MongoDB `ab_events`.

### 4.2. Admin Management & Analytics Endpoints (`Admin` Role Required)
1. `GET /api/v1/admin/experiments?scope=&moduleGroup=&role=&status=` — List all Macro Flow & Micro Page experiments with live exposure counts, lift summary, SRM flag.
2. `POST /api/v1/admin/experiments` — Create experiment + variants + targeting rules + namespace.
3. `PATCH /api/v1/admin/experiments/{id}` — Update traffic coverage, weights, targeting, status (`RUNNING` / `PAUSED` / `CONCLUDED`), or Kill-Switch + evict Redis.
4. `POST /api/v1/admin/experiments/{id}/rollout-winner` — Lock `winnerVariantKey`, set `ROLLED_OUT` (100% to winner), evict Redis.
5. `GET /api/v1/admin/experiments/{id}/scorecard?from=&to=&platform=&role=` — Per-variant stats, **Two-Proportion Z-test (`zScore`, `pValue`, `confidenceInterval95`, `relativeLiftPct`, `isSignificant`)**, **Chi-Square SRM check (`srmPValue`, `hasSrmWarning`)**, Guardrail delta, Peeking Gate status, daily time-series.
6. `GET /api/v1/admin/experiments/flows/{flowId}/funnel?from=&to=&role=&platform=` — Step-by-step cross-page funnel conversion (`Variant A` vs `Variant B`), drop-off % per step, and median end-to-end cycle time for `FLOW-01`..`FLOW-08`.
7. `GET /api/v1/admin/experiments/behavior/roles?from=&to=&platform=` — Dedicated **6 Canonical Role Behavior Matrix** (`Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`): top active screens, preferred variant trends, top triggers, drop-off pages, and conversion velocity per role.
8. `GET /api/v1/admin/experiments/behavior/overview?from=&to=&platform=&role=` — Top 15 User Journey Transitions (`fromPath → toPath`) and Peak Usage Hours heatmap (Web vs Mobile).
9. `GET /api/v1/admin/experiments/behavior/triggers?from=&to=&pagePath=&role=` — CTA & Trigger Leaderboard (`clickCount`, `uniqueUsers`, `ctr`, `postClickConversionRate`, `rageClickRate`).
10. `POST /api/v1/admin/experiments/seed-demo` *(dev/staging/demo profile only)* — Seeds realistic 14-day synthetic data across all 8 Macro Flows, 6 Canonical Roles, and key page experiments.

---

## 5. Detailed Phased Rollout Plan (Phase 0 → Phase 4)

### Phase 0 — Infrastructure, Database & Gateway Foundation
- Create `brandhub-infrastructure/database/migrations/2026-12-07-ab-testing-experiments.sql` (6 PostgreSQL tables including `ab_flow_funnel_stats`).
- Update `brandhub-infrastructure/database/init/init-mongo.js` (`ab_events` collection, 90d TTL, compound indexes).
- Update `brandhub-api-gateway/src/main/resources/application.yml` & `application-prod.yml` (`experiments-public` route + IP rate limit; `/api/v1/admin/experiments/**` via `JwtAuthFilter` + `ADMIN` guard).

### Phase 1 — Backend GrowthBook Payload, Event Ingest, Funnel & Statistics Engine (`brandhub-business-service`)
- Entities & Repositories: `AbExperiment`, `AbExperimentVariant`, `AbExperimentDailyStat`, `AbFlowFunnelStat`, `AbTriggerDailyStat`, `AbJourneyDailyStat`, `AbEventDocument`.
- Services: `GrowthBookFeaturePayloadService` (with Redis `ab:features:v1` + namespace rule serialization), `AbEventIngestionService` (with `identity_stitch` support), `AbRollupScheduler` (5-min rollup into daily stats + `ab_flow_funnel_stats`), `AbStatisticsEngine` (Z-test, 95% CI, SRM Chi-square, Peeking Gate).
- Controllers: `PublicExperimentController` & `AdminExperimentController` (all 10 Admin endpoints).

### Phase 2 — GrowthBook SDK, Experiment Registry, Auto-Tracking & `Admin → A/B Testing` Console (`brandhub-web`)
- Install `@growthbook/growthbook-react`.
- Core SDK & Registry:
  - `src/lib/experiments/experimentRegistry.ts` — Single source of truth declaring all **8 Macro Flows + 98 Route Components + 18 Admin Sub-Views** (typed keys, canonical roles, default Control values, namespaces, triggers).
  - `src/lib/experiments/growthbookClient.ts`, `abEventQueue.ts` (5s batch + `pagehide` beacon + Decree 13/2023 consent guard + Rage Click & Back Bounce auto-detectors), `ExperimentProvider.tsx`, `useBrandHubExperiment.ts`, `useMacroFlowExperiment.ts`.
  - Wire `<ExperimentProvider>` in `App.tsx`, global `[data-ab-trigger]` listener, `AnalyticsTracker` route transitions, `analytics.ts` conversion forwarding, and `identity_stitch` on auth success.
- **`Admin → A/B Testing` Console (`src/pages/admin/components/ab-testing/`)** with **6 sub-tabs**:
  1. **Experiment Manager** (CRUD, Scope filter `MACRO_FLOW` / `MICRO_PAGE`, Domain D1–D12 filter, Kill-Switch).
  2. **Statistical Scorecard** (Z-test, 95% CI, SRM alert, Guardrails, Peeking Gate, 100% Rollout Winner).
  3. **Macro System Flows (`FLOW-01` → `FLOW-08`)** (Side-by-side Variant A vs B multi-page funnel chart, step drop-off %, median cycle time).
  4. **6-Role Behavior Matrix** (`Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin` — per-role habit profile, top pages, preferred variants, friction hotspots).
  5. **CTA & Friction Leaderboard** (Top `data-ab-trigger`, CTR, post-click conversion, Rage/Dead Click & Back Bounce table).
  6. **QA Override Debugger** (Admin variant switcher with live badge & "Reset Overrides").
- Full `vi.json` / `en.json` i18n parity & Light/Dark mode support.

### Phase 3 — 100% Web Page & Macro Flow Instrumentation (`brandhub-web`)
Triển khai cuốn chiếu theo **4 Waves + Macro Flow Stitching** đảm bảo **115/115 màn hình (100% `web-page-catalog.md`)** và **8/8 Macro Flows** đều được gắn GrowthBook SDK + `data-ab-trigger`:
- **Wave 3A (D1 Public/SEO/Academy/Fallback + D2 Auth/Onboarding/Invites + D10 SePay Billing — 30 pages + `FLOW-01`, `FLOW-02`)**
- **Wave 3B (D3 Dashboards/Workspace + D4 Agency/Clients + D5 Media Package/Campaign/Requests — 28 pages + `FLOW-03`)**
- **Wave 3C (D6 Tasks/Approvals/8 Specialized Editors + D7 AI Studio/Trends/Video + D8 Publishing/Calendar/Social — 23 pages + `FLOW-04`, `FLOW-05`, `FLOW-06`)**
- **Wave 3D (D9 Library/Chat/Mail Hub + D11 Settings/Notifications + D12 Admin 5 Standalone Routes & 18 Sub-Views — 34 screens + `FLOW-07`, `FLOW-08`)**

### Phase 4 — Cross-Platform Mobile Parity (`brandhub-mobile-app`) & Automated 100% Coverage QA Hardening
- Install `@growthbook/growthbook-react` in `brandhub-mobile-app`, sync identical `userId`/`workspaceId`/`agencyId`/`role` attributes (`platform: "MOBILE"`), `ThemedButton` & `HeroHeader` `abTrigger` prop, and instrument core Mobile screens + `AdminMoreScreen` summary card.
- Add automated **100% Route Coverage Parity Test (`COV-AB-01`)** in Vitest verifying every non-redirect route in `AppRoutes.tsx` (98/98) and every Admin sub-view in `pages/admin/index.tsx` (18/18) is registered in `experimentRegistry.ts`.
- Run 7-day A/A sanity check (`exp_aa_sanity_check`), verify SRM `p > 0.05`, Decree 13/2023 opt-out, and fail-safe fallback.
