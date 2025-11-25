/*
  # Create Validation Votes System
  
  1. New Table
    - `creator_prediction_votes`
      - `id` (uuid, primary key)
      - `prediction_id` (uuid, references creator_predictions)
      - `voter_user_id` (uuid, references profiles)
      - `vote` (text, 'correct' or 'incorrect')
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Policy: PRIME members can vote
    - Policy: One vote per user per prediction
    - Policy: Can't vote on own predictions
  
  3. Auto-validation
    - Trigger: When 3 PRIME members vote same way → auto-validate
*/

-- Create validation votes table
CREATE TABLE IF NOT EXISTS creator_prediction_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES creator_predictions(id) ON DELETE CASCADE,
  voter_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  vote text NOT NULL CHECK (vote IN ('correct', 'incorrect')),
  created_at timestamptz DEFAULT now(),
  
  -- One vote per user per prediction
  UNIQUE(prediction_id, voter_user_id)
);

-- Enable RLS
ALTER TABLE creator_prediction_votes ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view votes
CREATE POLICY "Anyone can view votes"
  ON creator_prediction_votes
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: PRIME members can vote
CREATE POLICY "PRIME members can vote"
  ON creator_prediction_votes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- User must be PRIME (have vp_points > 0 or is admin/founder)
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND (vp_points > 0 OR role IN ('admin', 'founder'))
    )
    AND
    -- Can't vote on own predictions
    NOT EXISTS (
      SELECT 1 FROM creator_predictions
      WHERE id = prediction_id
      AND creator_user_id = auth.uid()
    )
  );

-- Function to check and auto-validation predictions
CREATE OR REPLACE FUNCTION check_auto_validation()
RETURNS TRIGGER AS $$
DECLARE
  correct_votes integer;
  incorrect_votes integer;
  pred creator_predictions;
BEGIN
  -- Get the prediction
  SELECT * INTO pred FROM creator_predictions WHERE id = NEW.prediction_id;
  
  -- Skip if already validated
  IF pred.is_correct IS NOT NULL THEN
    RETURN NEW;
  END IF;
  
  -- Count votes
  SELECT 
    COUNT(*) FILTER (WHERE vote = 'correct'),
    COUNT(*) FILTER (WHERE vote = 'incorrect')
  INTO correct_votes, incorrect_votes
  FROM creator_prediction_votes
  WHERE prediction_id = NEW.prediction_id;
  
  -- Auto-validate if 3 or more votes in same direction
  IF correct_votes >= 3 THEN
    UPDATE creator_predictions
    SET 
      is_correct = true,
      status = 'finished',
      validated_at = now(),
      validated_by = NEW.voter_user_id
    WHERE id = NEW.prediction_id;
    
    -- Award REP to creator
    DECLARE
      rep_reward integer;
    BEGIN
      rep_reward := CASE pred.tag
        WHEN 'SAFE' THEN 5
        WHEN 'VALUE' THEN 10
        WHEN 'FUN' THEN 3
        ELSE 5
      END;
      
      UPDATE profiles
      SET rep_points = rep_points + rep_reward
      WHERE id = pred.creator_user_id;
    END;
    
  ELSIF incorrect_votes >= 3 THEN
    UPDATE creator_predictions
    SET 
      is_correct = false,
      status = 'finished',
      validated_at = now(),
      validated_by = NEW.voter_user_id
    WHERE id = NEW.prediction_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on new vote
DROP TRIGGER IF EXISTS trigger_check_auto_validation ON creator_prediction_votes;
CREATE TRIGGER trigger_check_auto_validation
  AFTER INSERT ON creator_prediction_votes
  FOR EACH ROW
  EXECUTE FUNCTION check_auto_validation();

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_prediction_votes_prediction 
  ON creator_prediction_votes(prediction_id);
CREATE INDEX IF NOT EXISTS idx_prediction_votes_voter 
  ON creator_prediction_votes(voter_user_id);