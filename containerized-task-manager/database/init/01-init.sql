-- This file is run by PostgreSQL on first initialization.
-- Migrations are handled in application code (backend/src/config/database.js).
-- This file can seed initial data for development.

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Optional dev seed (uncomment if desired)
-- INSERT INTO users (email, password, name) VALUES
--   ('demo@example.com', '<bcrypt_hash>', 'Demo User');
