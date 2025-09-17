/*
  # Add patient name field to patient_records table

  1. Schema Changes
    - Add `patient_name` column to `patient_records` table
    - Set default value to ensure existing records remain valid
    - Add index for name-based queries

  2. Security
    - No changes to existing RLS policies
    - Name field follows same access patterns as other patient data
*/

-- Add patient_name column to existing table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patient_records' AND column_name = 'patient_name'
  ) THEN
    ALTER TABLE patient_records ADD COLUMN patient_name text NOT NULL DEFAULT 'Anonymous Patient';
  END IF;
END $$;

-- Add index for name-based searches
CREATE INDEX IF NOT EXISTS idx_patient_records_name ON patient_records (patient_name);