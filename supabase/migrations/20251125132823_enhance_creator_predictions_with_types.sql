/*
  # Enhance Creator Predictions with Types

  1. Updates to creator_predictions
    - Add prediction_type column (fun, safe, value)
    - Keep existing structure
    
  2. New Tables
    - creator_prediction_followers
    - creator_prediction_comments
    
  3. Functions
    - toggle_prediction_follow
    - validate_creator_prediction (with REP rewards)
    - get_creator_stats
*/

-- Add prediction_type if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'creator_predictions' AND column_name = 'prediction_type'
  ) THEN
    ALTER TABLE creator_predictions 
    ADD COLUMN prediction_type text DEFAULT 'value' CHECK (prediction_type IN ('fun', 'safe', 'value'));
  END IF;
END $$;

-- Followers Table
CREATE TABLE IF NOT EXISTS creator_prediction_followers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES creator_predictions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  followed_at timestamptz DEFAULT now(),
  UNIQUE(prediction_id, user_id)
);

-- Comments Table
CREATE TABLE IF NOT EXISTS creator_prediction_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES creator_predictions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_creator_prediction_followers_prediction ON creator_prediction_followers(prediction_id);
CREATE INDEX IF NOT EXISTS idx_creator_prediction_followers_user ON creator_prediction_followers(user_id);
CREATE INDEX IF NOT EXISTS idx_creator_prediction_comments_prediction ON creator_prediction_comments(prediction_id);

-- Enable RLS
ALTER TABLE creator_prediction_followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_prediction_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for followers
CREATE POLICY "Anyone can view followers"
  ON creator_prediction_followers FOR SELECT
  USING (true);

CREATE POLICY "Users can follow predictions"
  ON creator_prediction_followers FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unfollow predictions"
  ON creator_prediction_followers FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for comments
CREATE POLICY "Anyone can view comments"
  ON creator_prediction_comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can comment"
  ON creator_prediction_comments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own comments"
  ON creator_prediction_comments FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Function to toggle follow
CREATE OR REPLACE FUNCTION toggle_prediction_follow(
  p_prediction_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_following boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  SELECT EXISTS (
    SELECT 1 FROM creator_prediction_followers
    WHERE prediction_id = p_prediction_id AND user_id = v_user_id
  ) INTO v_is_following;
  
  IF v_is_following THEN
    DELETE FROM creator_prediction_followers
    WHERE prediction_id = p_prediction_id AND user_id = v_user_id;
    
    RETURN jsonb_build_object('success', true, 'following', false);
  ELSE
    INSERT INTO creator_prediction_followers (prediction_id, user_id)
    VALUES (p_prediction_id, v_user_id);
    
    RETURN jsonb_build_object('success', true, 'following', true);
  END IF;
END;
$$;

-- Function to validate creator prediction result
CREATE OR REPLACE FUNCTION validate_creator_prediction(
  p_prediction_id uuid,
  p_is_correct boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_creator_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = v_user_id AND role IN ('admin', 'founder')
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;
  
  SELECT creator_user_id INTO v_creator_id
  FROM creator_predictions
  WHERE id = p_prediction_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Prediction not found');
  END IF;
  
  UPDATE creator_predictions
  SET 
    is_correct = p_is_correct,
    status = 'validated',
    validated_at = now(),
    validated_by_user_id = v_user_id
  WHERE id = p_prediction_id;
  
  IF p_is_correct THEN
    UPDATE profiles
    SET rep_points = rep_points + 25
    WHERE id = v_creator_id;
    
    INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
    VALUES (v_creator_id, 25, 'creator_prediction_win', p_prediction_id, 'Prédiction PRIME gagnante - Reputation');
  END IF;
  
  RETURN jsonb_build_object('success', true, 'message', 'Prediction validated');
END;
$$;

-- Function to get creator stats
CREATE OR REPLACE FUNCTION get_creator_stats(
  p_creator_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total integer;
  v_won integer;
  v_lost integer;
  v_pending integer;
  v_win_rate numeric;
  v_followers integer;
BEGIN
  SELECT COUNT(*) INTO v_total
  FROM creator_predictions
  WHERE creator_user_id = p_creator_id;
  
  SELECT COUNT(*) INTO v_won
  FROM creator_predictions
  WHERE creator_user_id = p_creator_id AND is_correct = true;
  
  SELECT COUNT(*) INTO v_lost
  FROM creator_predictions
  WHERE creator_user_id = p_creator_id AND is_correct = false;
  
  SELECT COUNT(*) INTO v_pending
  FROM creator_predictions
  WHERE creator_user_id = p_creator_id AND status = 'pending';
  
  IF (v_won + v_lost) > 0 THEN
    v_win_rate := ROUND((v_won::numeric / (v_won + v_lost)) * 100, 1);
  ELSE
    v_win_rate := 0;
  END IF;
  
  SELECT COUNT(DISTINCT user_id) INTO v_followers
  FROM creator_prediction_followers cpf
  JOIN creator_predictions cp ON cp.id = cpf.prediction_id
  WHERE cp.creator_user_id = p_creator_id;
  
  RETURN jsonb_build_object(
    'total', v_total,
    'won', v_won,
    'lost', v_lost,
    'pending', v_pending,
    'win_rate', v_win_rate,
    'followers', v_followers
  );
END;
$$;
