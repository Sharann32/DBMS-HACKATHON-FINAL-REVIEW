-- Add failed attempts and lockout time columns to the users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_attempts INT DEFAULT 0 NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS lockout_time TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Add indexes on foreign keys to optimize joins and cascade deletes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_user_id ON security_logs(user_id);
