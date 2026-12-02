ALTER TABLE campaign_deployments
    ADD COLUMN IF NOT EXISTS excluded_subtask_ids JSONB NOT NULL DEFAULT '[]'::jsonb;
