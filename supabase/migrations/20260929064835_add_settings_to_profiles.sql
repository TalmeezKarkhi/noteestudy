-- Add settings jsonb column to profiles for persisting user preferences
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS settings jsonb NOT NULL DEFAULT '{}'::jsonb;