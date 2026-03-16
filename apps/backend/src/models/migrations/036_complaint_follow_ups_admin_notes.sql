-- Migration: Add admin_notes to complaint_follow_ups for collector/admin responses per reopen

ALTER TABLE complaint_follow_ups
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS admin_notes_ar TEXT;
