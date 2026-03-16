-- Add previous_response_ar to complaint_follow_ups to persist the collector/admin
-- resolve that was rejected when tenant reopened. Run this migration manually.
ALTER TABLE complaint_follow_ups
ADD COLUMN IF NOT EXISTS previous_response_ar text;
