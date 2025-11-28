-- Add signature_data column to signatories table
-- Run this in Supabase SQL Editor

ALTER TABLE signatories 
ADD COLUMN IF NOT EXISTS signature_data TEXT;

-- This column stores the base64 encoded PNG image of the signature
COMMENT ON COLUMN signatories.signature_data IS 'Base64 encoded PNG image of the digital signature';
