-- Configuration groups table
CREATE TABLE IF NOT EXISTS configuration_groups (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  description VARCHAR(1024),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id BIGSERIAL PRIMARY KEY,
  setting_key VARCHAR(255) NOT NULL,
  setting_value TEXT NOT NULL,
  description VARCHAR(1024),
  configuration_group_id BIGINT NOT NULL REFERENCES configuration_groups(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_settings_configuration_group_id
ON settings(configuration_group_id);