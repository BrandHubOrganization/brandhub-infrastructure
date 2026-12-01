-- BrandHub Academy catalog, user watch progress, and session telemetry (AcademyLesson, AcademyUserProgress, AcademyWatchSession).
-- Also ensures audit_action includes DOWNLOAD_LINK_ISSUED and task_type includes all 8 active task types.
-- Additive & idempotent; safe to run multiple times. psql -X -v ON_ERROR_STOP=1
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'DOWNLOAD_LINK_ISSUED';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'SURVEY';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'EVENT_PLAN';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'PRESS_RECOMMENDATION';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'SHORT_VIDEO';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'KOL_BOOKING';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'WORKSHOP';
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'EMAIL_NEWSLETTER';

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS academy_lessons (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_key          VARCHAR(120) NOT NULL UNIQUE,
    slug                VARCHAR(120) NOT NULL,
    global_index        INTEGER      NOT NULL,
    course_id           VARCHAR(100) NOT NULL,
    course_slug         VARCHAR(120) NOT NULL,
    course_num          INTEGER      NOT NULL,
    course_title_vi     VARCHAR(255) NOT NULL,
    course_title_en     VARCHAR(255) NOT NULL,
    target_role         VARCHAR(32)  NOT NULL,
    workspace_mode      VARCHAR(32)  NOT NULL,
    title_vi            VARCHAR(300) NOT NULL,
    title_en            VARCHAR(300) NOT NULL,
    summary_vi          TEXT         NOT NULL,
    duration_sec_h      INTEGER      NOT NULL,
    duration_sec_v      INTEGER      NOT NULL,
    fps                 INTEGER      NOT NULL DEFAULT 60,
    video_url_h         VARCHAR(512) NOT NULL,
    video_url_v         VARCHAR(512) NOT NULL,
    poster_url_h        VARCHAR(512),
    poster_url_v        VARCHAR(512),
    public_visible      BOOLEAN      NOT NULL DEFAULT TRUE,
    featured_on_landing BOOLEAN      NOT NULL DEFAULT FALSE,
    editorial_only      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
ALTER TABLE academy_lessons
    ADD COLUMN IF NOT EXISTS editorial_only BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_academy_lessons_lesson_key ON academy_lessons (lesson_key);
CREATE INDEX IF NOT EXISTS idx_academy_lessons_course_id ON academy_lessons (course_id);
CREATE INDEX IF NOT EXISTS idx_academy_lessons_global_index ON academy_lessons (global_index);
CREATE INDEX IF NOT EXISTS idx_academy_lessons_target_role ON academy_lessons (target_role);

DROP TRIGGER IF EXISTS trg_academy_lessons_updated_at ON academy_lessons;
CREATE TRIGGER trg_academy_lessons_updated_at
BEFORE UPDATE ON academy_lessons
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS academy_user_progress (
    id                      UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID             NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_key              VARCHAR(120)     NOT NULL REFERENCES academy_lessons(lesson_key) ON DELETE CASCADE,
    course_id               VARCHAR(100)     NOT NULL,
    best_watch_seconds      INTEGER          NOT NULL DEFAULT 0,
    last_position_sec       INTEGER          NOT NULL DEFAULT 0,
    best_completion_percent DOUBLE PRECISION NOT NULL DEFAULT 0,
    completed               BOOLEAN          NOT NULL DEFAULT FALSE,
    watch_count             INTEGER          NOT NULL DEFAULT 0,
    completed_at            TIMESTAMPTZ,
    updated_at              TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_academy_user_progress_user_lesson UNIQUE (user_id, lesson_key)
);
CREATE INDEX IF NOT EXISTS idx_academy_user_progress_user_id ON academy_user_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_academy_user_progress_lesson_key ON academy_user_progress (lesson_key);

CREATE TABLE IF NOT EXISTS academy_watch_sessions (
    id                 UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    session_token      VARCHAR(128)     NOT NULL UNIQUE,
    user_id            UUID             REFERENCES users(id) ON DELETE SET NULL,
    user_email         VARCHAR(255),
    user_display_name  VARCHAR(255),
    viewer_role        VARCHAR(32)      NOT NULL,
    workspace_mode     VARCHAR(32),
    lesson_key         VARCHAR(120)     NOT NULL REFERENCES academy_lessons(lesson_key) ON DELETE CASCADE,
    course_id          VARCHAR(100)     NOT NULL,
    aspect_ratio       VARCHAR(16)      NOT NULL,
    entry_surface      VARCHAR(32)      NOT NULL,
    watched_seconds    INTEGER          NOT NULL DEFAULT 0,
    max_position_sec   INTEGER          NOT NULL DEFAULT 0,
    duration_sec       INTEGER          NOT NULL,
    completion_percent DOUBLE PRECISION NOT NULL DEFAULT 0,
    completed          BOOLEAN          NOT NULL DEFAULT FALSE,
    started_at         TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    last_heartbeat_at  TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_academy_watch_sessions_token ON academy_watch_sessions (session_token);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_started_at ON academy_watch_sessions (started_at);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_last_heartbeat ON academy_watch_sessions (last_heartbeat_at);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_lesson_key ON academy_watch_sessions (lesson_key);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_course_id ON academy_watch_sessions (course_id);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_viewer_role ON academy_watch_sessions (viewer_role);
CREATE INDEX IF NOT EXISTS idx_academy_watch_sessions_user_id ON academy_watch_sessions (user_id);

INSERT INTO brandhub_schema_migrations (version, description)
VALUES ('20261125_academy_lessons_and_telemetry_v1', 'BrandHub Academy lessons catalog, user progress, and watch session telemetry')
ON CONFLICT (version) DO NOTHING;

COMMIT;
