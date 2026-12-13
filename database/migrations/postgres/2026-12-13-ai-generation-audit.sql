BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS ai_generation_logs (
    id uuid PRIMARY KEY,
    workspace_id uuid NOT NULL,
    user_id uuid NOT NULL,
    task_id uuid,
    feature text NOT NULL CHECK (feature IN ('CAPTION', 'IMAGE', 'VIDEO')),
    operation text NOT NULL,
    started_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    status text NOT NULL DEFAULT 'RUNNING'
        CHECK (status IN ('RUNNING', 'WAITING', 'UNKNOWN', 'SUCCEEDED', 'FAILED')),
    error_code text,
    UNIQUE (id, feature)
);

CREATE INDEX IF NOT EXISTS ai_generation_logs_workspace_time_idx
    ON ai_generation_logs (workspace_id, started_at DESC);

CREATE TABLE IF NOT EXISTS ai_caption_log_details (
    log_id uuid PRIMARY KEY,
    feature text NOT NULL DEFAULT 'CAPTION' CHECK (feature = 'CAPTION'),
    prompt text,
    inputs jsonb NOT NULL DEFAULT '{}',
    provider text,
    model text,
    result_ref text,
    FOREIGN KEY (log_id, feature) REFERENCES ai_generation_logs (id, feature)
);

CREATE TABLE IF NOT EXISTS ai_image_log_details (
    log_id uuid PRIMARY KEY,
    feature text NOT NULL DEFAULT 'IMAGE' CHECK (feature = 'IMAGE'),
    prompt text,
    inputs jsonb NOT NULL DEFAULT '{}',
    provider text,
    model text,
    result_ref text,
    FOREIGN KEY (log_id, feature) REFERENCES ai_generation_logs (id, feature)
);

CREATE TABLE IF NOT EXISTS ai_video_log_details (
    log_id uuid PRIMARY KEY,
    feature text NOT NULL DEFAULT 'VIDEO' CHECK (feature = 'VIDEO'),
    prompt text,
    inputs jsonb NOT NULL DEFAULT '{}',
    provider text,
    model text,
    result_ref text,
    FOREIGN KEY (log_id, feature) REFERENCES ai_generation_logs (id, feature)
);

COMMIT;
