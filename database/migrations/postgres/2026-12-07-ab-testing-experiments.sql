-- BrandHub GrowthBook SDK A/B Testing & Behavioral Analytics (v2.0)
-- Covers 8 Macro System Flows (FLOW-01..FLOW-08), 6 Canonical Roles (Guest, Owner, Manager, Creator, Client, Admin),
-- and 100% of Web route components & Admin sub-views.
-- Idempotent PostgreSQL migration (safe to re-run).

CREATE TABLE IF NOT EXISTS ab_experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_key VARCHAR(120) NOT NULL UNIQUE,
    feature_key VARCHAR(120) NOT NULL UNIQUE,
    scope VARCHAR(24) NOT NULL DEFAULT 'MICRO_PAGE',        -- MICRO_PAGE | MACRO_FLOW
    flow_id VARCHAR(24),                                    -- FLOW-01 .. FLOW-08
    flow_steps TEXT NOT NULL DEFAULT '[]',                  -- JSON array of ordered step keys
    attribution_window_days INT NOT NULL DEFAULT 7,
    name VARCHAR(255) NOT NULL,
    hypothesis TEXT,
    module_group VARCHAR(64) NOT NULL,                      -- D1_PUBLIC .. D12_ADMIN | MACRO_FLOW
    target_pages TEXT NOT NULL DEFAULT '[]',                -- JSON array of normalized route paths
    platform VARCHAR(16) NOT NULL DEFAULT 'ALL',            -- ALL | WEB | MOBILE
    bucketing_unit VARCHAR(32) NOT NULL DEFAULT 'user_id',  -- anonymous_id | user_id | workspace_id | agency_id | token_hash
    target_roles TEXT NOT NULL DEFAULT '[]',                -- JSON array of canonical roles
    target_plans TEXT NOT NULL DEFAULT '[]',                -- JSON array of plan codes
    namespace_key VARCHAR(80),                              -- Mutual exclusion namespace
    namespace_range_start NUMERIC(5,4) NOT NULL DEFAULT 0.0000,
    namespace_range_end NUMERIC(5,4) NOT NULL DEFAULT 1.0000,
    traffic_coverage NUMERIC(5,4) NOT NULL DEFAULT 1.0000,
    status VARCHAR(24) NOT NULL DEFAULT 'DRAFT',            -- DRAFT | RUNNING | PAUSED | CONCLUDED | ROLLED_OUT
    primary_metric VARCHAR(120) NOT NULL,
    guardrail_metrics TEXT NOT NULL DEFAULT '[]',           -- JSON array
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

CREATE INDEX IF NOT EXISTS idx_ab_experiments_status ON ab_experiments (status);
CREATE INDEX IF NOT EXISTS idx_ab_experiments_scope_flow ON ab_experiments (scope, flow_id);
CREATE INDEX IF NOT EXISTS idx_ab_experiments_module ON ab_experiments (module_group);

CREATE TABLE IF NOT EXISTS ab_experiment_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID NOT NULL REFERENCES ab_experiments(id) ON DELETE CASCADE,
    variant_key VARCHAR(64) NOT NULL,                       -- control | treatment_b | treatment_c
    label VARCHAR(160) NOT NULL,
    is_control BOOLEAN NOT NULL DEFAULT FALSE,
    weight NUMERIC(5,4) NOT NULL DEFAULT 0.5000,
    payload_json TEXT NOT NULL DEFAULT '{}',
    CONSTRAINT uq_ab_experiment_variant UNIQUE (experiment_id, variant_key)
);

CREATE INDEX IF NOT EXISTS idx_ab_variants_exp_id ON ab_experiment_variants (experiment_id);

CREATE TABLE IF NOT EXISTS ab_experiment_daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    CONSTRAINT uq_ab_daily_stats UNIQUE (stat_date, experiment_key, variant_key, platform, role)
);

CREATE INDEX IF NOT EXISTS idx_ab_daily_stats_exp_date ON ab_experiment_daily_stats (experiment_key, stat_date);

CREATE TABLE IF NOT EXISTS ab_flow_funnel_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stat_date DATE NOT NULL,
    flow_id VARCHAR(24) NOT NULL,
    experiment_key VARCHAR(120) NOT NULL,
    variant_key VARCHAR(64) NOT NULL,
    step_index INT NOT NULL,
    step_key VARCHAR(120) NOT NULL,
    role VARCHAR(24) NOT NULL DEFAULT 'ALL',
    platform VARCHAR(16) NOT NULL DEFAULT 'ALL',
    reached_units BIGINT NOT NULL DEFAULT 0,
    median_time_from_start_ms BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_ab_flow_funnel UNIQUE (stat_date, flow_id, experiment_key, variant_key, step_index, role, platform)
);

CREATE INDEX IF NOT EXISTS idx_ab_flow_funnel_flow_date ON ab_flow_funnel_stats (flow_id, stat_date);

CREATE TABLE IF NOT EXISTS ab_trigger_daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stat_date DATE NOT NULL,
    trigger_id VARCHAR(160) NOT NULL,
    page_path VARCHAR(200) NOT NULL,
    platform VARCHAR(16) NOT NULL DEFAULT 'WEB',
    role VARCHAR(24) NOT NULL DEFAULT 'Guest',
    click_count BIGINT NOT NULL DEFAULT 0,
    unique_users BIGINT NOT NULL DEFAULT 0,
    rage_click_count BIGINT NOT NULL DEFAULT 0,
    post_click_conversions BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_ab_trigger_daily UNIQUE (stat_date, trigger_id, page_path, platform, role)
);

CREATE INDEX IF NOT EXISTS idx_ab_trigger_daily_date_role ON ab_trigger_daily_stats (stat_date, role);

CREATE TABLE IF NOT EXISTS ab_journey_daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stat_date DATE NOT NULL,
    from_path VARCHAR(200) NOT NULL,
    to_path VARCHAR(200) NOT NULL,
    platform VARCHAR(16) NOT NULL DEFAULT 'WEB',
    role VARCHAR(24) NOT NULL DEFAULT 'Guest',
    transition_count BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_ab_journey_daily UNIQUE (stat_date, from_path, to_path, platform, role)
);

CREATE INDEX IF NOT EXISTS idx_ab_journey_daily_date_role ON ab_journey_daily_stats (stat_date, role);
