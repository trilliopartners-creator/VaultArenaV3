/*
  # Add REP Rewards for Predictions

  1. Updates
    - Modify match validation to grant REP points
    - Grant +15 REP for correct predictions
    - Update mission progress for prediction wins
    - Log REP transactions
*/

-- Function to grant REP for prediction win
CREATE OR REPLACE FUNCTION grant_prediction_win_rep(
  p_user_id uuid,
  p_prediction_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rep_amount integer := 15;
BEGIN
  -- Grant REP points
  UPDATE profiles
  SET rep_points = rep_points + v_rep_amount
  WHERE id = p_user_id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (p_user_id, v_rep_amount, 'prediction_win', p_prediction_id, 'Prédiction gagnante');
  
  -- Update mission progress
  PERFORM add_mission_progress('first_prediction', 1);
  PERFORM add_mission_progress('win_5_predictions', 1);
  PERFORM add_mission_progress('win_10_predictions', 1);
END;
$$;

-- Update the validate_match_result function to grant REP
CREATE OR REPLACE FUNCTION validate_match_result(
  p_match_id uuid,
  p_winner text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_prediction record;
  v_match record;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Check if user is admin
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = v_user_id AND role IN ('admin', 'founder')
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;
  
  -- Get match details
  SELECT * INTO v_match
  FROM matches
  WHERE id = p_match_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Match not found');
  END IF;
  
  -- Update match status
  UPDATE matches
  SET 
    status = 'completed',
    winner = p_winner,
    validated_at = now(),
    validated_by = v_user_id
  WHERE id = p_match_id;
  
  -- Process all predictions for this match
  FOR v_prediction IN
    SELECT * FROM match_predictions
    WHERE match_id = p_match_id
  LOOP
    IF v_prediction.predicted_winner = p_winner THEN
      -- Winner prediction
      UPDATE match_predictions
      SET result = 'win'
      WHERE id = v_prediction.id;
      
      -- Update user stats
      UPDATE profiles
      SET 
        total_wins = COALESCE(total_wins, 0) + 1,
        vt_points = COALESCE(vt_points, 0) + 10,
        current_streak = COALESCE(current_streak, 0) + 1,
        best_streak = GREATEST(COALESCE(best_streak, 0), COALESCE(current_streak, 0) + 1)
      WHERE id = v_prediction.user_id;
      
      -- Grant REP reward
      PERFORM grant_prediction_win_rep(v_prediction.user_id, v_prediction.id);
      
    ELSE
      -- Lost prediction
      UPDATE match_predictions
      SET result = 'loss'
      WHERE id = v_prediction.id;
      
      -- Update user stats
      UPDATE profiles
      SET 
        total_losses = COALESCE(total_losses, 0) + 1,
        current_streak = 0
      WHERE id = v_prediction.user_id;
    END IF;
  END LOOP;
  
  RETURN jsonb_build_object('success', true, 'message', 'Match validated successfully');
END;
$$;
