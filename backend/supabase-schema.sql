-- Supabase Schema for Contract Management POC
-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- SOWs Table (Main table for Statement of Work documents)
CREATE TABLE IF NOT EXISTS sows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_number VARCHAR(50) NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    version INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'Started',
    effective_start_date DATE,
    effective_end_date DATE,
    minimum_engagement_months INTEGER,
    scope TEXT,
    hourly_rates JSONB,
    pdf_url TEXT,
    extracted_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Status History Table (Track status changes)
CREATE TABLE IF NOT EXISTS status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Signatories Table (Track who needs to sign)
CREATE TABLE IF NOT EXISTS signatories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    party VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    email VARCHAR(255),
    signed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'Pending'
);

-- Comparisons Table (Store SOW comparison results)
CREATE TABLE IF NOT EXISTS comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_1_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    sow_2_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    changes JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sows_status ON sows(status);
CREATE INDEX IF NOT EXISTS idx_sows_client ON sows(client_name);
CREATE INDEX IF NOT EXISTS idx_sows_end_date ON sows(effective_end_date);
CREATE INDEX IF NOT EXISTS idx_status_history_sow ON status_history(sow_id);
CREATE INDEX IF NOT EXISTS idx_signatories_sow ON signatories(sow_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to sows table
DROP TRIGGER IF EXISTS update_sows_updated_at ON sows;
CREATE TRIGGER update_sows_updated_at
    BEFORE UPDATE ON sows
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS) - Optional but recommended
ALTER TABLE sows ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatories ENABLE ROW LEVEL SECURITY;
ALTER TABLE comparisons ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for development)
-- In production, you'd want more restrictive policies

-- SOWs policies
CREATE POLICY "Allow all operations on sows" ON sows
    FOR ALL USING (true) WITH CHECK (true);

-- Status History policies
CREATE POLICY "Allow all operations on status_history" ON status_history
    FOR ALL USING (true) WITH CHECK (true);

-- Signatories policies
CREATE POLICY "Allow all operations on signatories" ON signatories
    FOR ALL USING (true) WITH CHECK (true);

-- Comparisons policies
CREATE POLICY "Allow all operations on comparisons" ON comparisons
    FOR ALL USING (true) WITH CHECK (true);

-- Create storage bucket for PDFs (run in Supabase Dashboard > Storage)
-- Note: This needs to be done via Supabase Dashboard UI:
-- 1. Go to Storage
-- 2. Create new bucket named "sow-pdfs"
-- 3. Set it to Public (or configure RLS policies)

-- Verify tables were created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('sows', 'status_history', 'signatories', 'comparisons');
