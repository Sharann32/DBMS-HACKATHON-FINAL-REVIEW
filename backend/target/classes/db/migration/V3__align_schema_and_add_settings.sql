-- Remove redundant key/value columns if they were created by Hibernate ddl-auto
ALTER TABLE settings DROP COLUMN IF EXISTS key;
ALTER TABLE settings DROP COLUMN IF EXISTS value;

-- Add cascade delete to security_logs(user_id)
ALTER TABLE security_logs DROP CONSTRAINT IF EXISTS security_logs_user_id_fkey;
ALTER TABLE security_logs DROP CONSTRAINT IF EXISTS fk_security_logs_user_id;
ALTER TABLE security_logs
  ADD CONSTRAINT fk_security_logs_user_id
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Add cascade delete to user_sessions(user_id)
ALTER TABLE user_sessions DROP CONSTRAINT IF EXISTS user_sessions_user_id_fkey;
ALTER TABLE user_sessions DROP CONSTRAINT IF EXISTS fk_user_sessions_user_id;
ALTER TABLE user_sessions
  ADD CONSTRAINT fk_user_sessions_user_id
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Add missing settings columns to user_settings
ALTER TABLE user_settings
  ADD COLUMN IF NOT EXISTS private_account BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_email BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS activity BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS data_sharing BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS security_alerts BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS device_sessions BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS auto_save BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS performance_mode BOOLEAN DEFAULT false;
