-- Migration: Add complaint_follow_ups, complaint_follow_up_images, complaint_images
-- For reopen with notes/images and multiple images on create

-- Follow-ups when tenant reopens a complaint
CREATE TABLE IF NOT EXISTS complaint_follow_ups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  notes TEXT,
  notes_ar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_complaint_follow_ups_complaint_id ON complaint_follow_ups(complaint_id);

-- Images attached to follow-ups
CREATE TABLE IF NOT EXISTS complaint_follow_up_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follow_up_id UUID NOT NULL REFERENCES complaint_follow_ups(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_complaint_follow_up_images_follow_up_id ON complaint_follow_up_images(follow_up_id);

-- Multiple images per complaint (for create)
CREATE TABLE IF NOT EXISTS complaint_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_complaint_images_complaint_id ON complaint_images(complaint_id);

-- Backfill: copy existing image_url to complaint_images for backward compat
INSERT INTO complaint_images (complaint_id, image_url, sort_order)
SELECT c.id, c.image_url, 0 FROM complaints c
WHERE c.image_url IS NOT NULL AND c.image_url != ''
AND NOT EXISTS (SELECT 1 FROM complaint_images ci WHERE ci.complaint_id = c.id);
