/*
  # Add is_saving and is_default_budget columns to transactions

  1. Changes to transactions table
    - Add `is_saving` (boolean) - marks if transaction is a saving amount
      - Default: false
      - Used to exclude saving amounts from current month budget calculations
    - Add `is_default_budget` (boolean) - marks if transaction uses default budget
      - Default: true
      - Used to track budget association preference
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'is_saving'
  ) THEN
    ALTER TABLE transactions ADD COLUMN is_saving boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'is_default_budget'
  ) THEN
    ALTER TABLE transactions ADD COLUMN is_default_budget boolean DEFAULT true;
  END IF;
END $$;