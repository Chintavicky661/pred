/*
  # Create patient records table for diabetes prediction

  1. New Tables
    - `patient_records`
      - `id` (bigint, primary key, auto-increment)
      - `pregnancies` (integer) - Number of pregnancies
      - `glucose` (numeric) - Glucose level in mg/dL
      - `blood_pressure` (numeric) - Blood pressure in mmHg
      - `skin_thickness` (numeric) - Skin thickness in mm
      - `insulin` (numeric) - Insulin level in μU/mL
      - `bmi` (numeric) - Body Mass Index in kg/m²
      - `dpf` (numeric) - Diabetes Pedigree Function
      - `age` (integer) - Age in years
      - `result` (text) - Prediction result: 'Diabetic' or 'Non-Diabetic'
      - `probability` (numeric) - Prediction probability score (0-1)
      - `confidence` (numeric) - Confidence level of prediction (0-1)
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on `patient_records` table
    - Add policies for public read/write access (for demo purposes)

  3. Notes
    - All numeric fields use NUMERIC type for precision
    - Timestamps automatically set to current time
    - Public access enabled for demonstration
*/

CREATE TABLE IF NOT EXISTS patient_records (
  id bigserial PRIMARY KEY,
  pregnancies integer NOT NULL DEFAULT 0,
  glucose numeric(5,2) NOT NULL DEFAULT 0,
  blood_pressure numeric(5,2) NOT NULL DEFAULT 0,
  skin_thickness numeric(5,2) NOT NULL DEFAULT 0,
  insulin numeric(6,2) NOT NULL DEFAULT 0,
  bmi numeric(5,2) NOT NULL DEFAULT 0,
  dpf numeric(6,3) NOT NULL DEFAULT 0,
  age integer NOT NULL DEFAULT 0,
  result text NOT NULL CHECK (result IN ('Diabetic', 'Non-Diabetic')),
  probability numeric(4,3) NOT NULL DEFAULT 0 CHECK (probability >= 0 AND probability <= 1),
  confidence numeric(4,3) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE patient_records ENABLE ROW LEVEL SECURITY;

-- Allow public read access for demonstration
CREATE POLICY "Public can read patient records"
  ON patient_records
  FOR SELECT
  TO public
  USING (true);

-- Allow public insert access for demonstration
CREATE POLICY "Public can insert patient records"
  ON patient_records
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create index for faster queries on creation date
CREATE INDEX IF NOT EXISTS idx_patient_records_created_at 
  ON patient_records (created_at DESC);

-- Create index for faster queries on results
CREATE INDEX IF NOT EXISTS idx_patient_records_result 
  ON patient_records (result);