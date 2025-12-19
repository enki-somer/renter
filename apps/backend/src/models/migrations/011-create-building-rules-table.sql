-- Migration: Create building rules and policies table
-- This table stores building rules, procedures, penalties, and payment policies

CREATE TABLE IF NOT EXISTS building_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    section VARCHAR(50) NOT NULL CHECK (section IN (
        'noise', 
        'visitors', 
        'parking', 
        'pets', 
        'procedures', 
        'penalties', 
        'payment_policy'
    )),
    title VARCHAR(255),
    title_ar VARCHAR(255),
    content TEXT,
    content_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(building_id, section)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_building_rules_building_id ON building_rules(building_id);
CREATE INDEX IF NOT EXISTS idx_building_rules_section ON building_rules(section);

-- Add comment to table
COMMENT ON TABLE building_rules IS 'Stores building rules, procedures, penalties, and payment policies per building';




