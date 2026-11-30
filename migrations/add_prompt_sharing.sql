ALTER TABLE prompts ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_prompts_is_public ON prompts(is_public);
