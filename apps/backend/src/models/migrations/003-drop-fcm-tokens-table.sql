-- Migration: Drop FCM Tokens table
-- Date: 2025-01-XX
-- Description: Removes FCM tokens table and related indexes

DROP INDEX IF EXISTS idx_fcm_tokens_user_id;
DROP INDEX IF EXISTS idx_fcm_tokens_token;
DROP TABLE IF EXISTS fcm_tokens;

