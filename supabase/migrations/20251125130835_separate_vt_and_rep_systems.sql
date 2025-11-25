/*
  # Separate VT and REP Points Systems

  1. Changes
    - VT Points: Only for predictions/competitions/leaderboard
    - REP Points (Reputation): Only for shop/social/missions
    - Remove VT points from match validation
    - Keep only REP rewards for social activities
    
  2. Updates
    - Update validate_match_result to NOT give VT points
    - Update grant_prediction_win_rep to give ONLY REP
    - Ensure mission rewards are REP only
*/

-- Update function to grant REP for prediction win (NO VT)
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
  -- Grant ONLY REP points (not VT)
  UPDATE profiles
  SET rep_points = rep_points + v_rep_amount
  WHERE id = p_user_id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (p_user_id, v_rep_amount, 'prediction_win', p_prediction_id, 'Victoire - Reputation gagnée');
  
  -- Update mission progress
  PERFORM add_mission_progress('first_prediction', 1);
  PERFORM add_mission_progress('win_5_predictions', 1);
  PERFORM add_mission_progress('win_10_predictions', 1);
END;
$$;

-- Update validate_match_result: VT for competition, REP for social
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
      
      -- Update user COMPETITION stats (VT points for leaderboard)
      UPDATE profiles
      SET 
        total_wins = COALESCE(total_wins, 0) + 1,
        vt_points = COALESCE(vt_points, 0) + 10,
        current_streak = COALESCE(current_streak, 0) + 1,
        best_streak = GREATEST(COALESCE(best_streak, 0), COALESCE(current_streak, 0) + 1)
      WHERE id = v_prediction.user_id;
      
      -- Grant REP reward for SOCIAL/SHOP system (separate from VT)
      PERFORM grant_prediction_win_rep(v_prediction.user_id, v_prediction.id);
      
    ELSE
      -- Lost prediction
      UPDATE match_predictions
      SET result = 'loss'
      WHERE id = v_prediction.id;
      
      -- Update user stats (VT competition only)
      UPDATE profiles
      SET 
        total_losses = COALESCE(total_losses, 0) + 1,
        current_streak = 0
      WHERE id = v_prediction.user_id;
    END IF;
  END LOOP;
  
  RETURN jsonb_build_object('success', true, 'message', 'Match validé: VT pour compétition, REP pour social');
END;
$$;

-- Update registration bonus description
CREATE OR REPLACE FUNCTION grant_registration_bonus()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Grant 50 REP points for social/shop
  UPDATE profiles
  SET rep_points = 50
  WHERE id = NEW.id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, description)
  VALUES (NEW.id, 50, 'registration', 'Bonus d''inscription - Reputation');
  
  RETURN NEW;
END;
$$;

-- Update mission claim description
CREATE OR REPLACE FUNCTION claim_mission_reward(
  p_mission_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_rep_reward integer;
  v_mission_title text;
  v_completed boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Check if mission is completed and not claimed
  SELECT 
    m.rep_reward,
    m.title,
    (um.completed_at IS NOT NULL AND um.claimed_at IS NULL) as can_claim
  INTO v_rep_reward, v_mission_title, v_completed
  FROM user_missions um
  JOIN missions m ON m.id = um.mission_id
  WHERE um.user_id = v_user_id AND um.mission_id = p_mission_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission not found');
  END IF;
  
  IF NOT v_completed THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission not completed or already claimed');
  END IF;
  
  -- Grant REP reward (reputation for social/shop)
  UPDATE profiles
  SET rep_points = rep_points + v_rep_reward
  WHERE id = v_user_id;
  
  -- Mark as claimed
  UPDATE user_missions
  SET claimed_at = now()
  WHERE user_id = v_user_id AND mission_id = p_mission_id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (v_user_id, v_rep_reward, 'mission', p_mission_id, 'Mission: ' || v_mission_title || ' - Reputation');
  
  RETURN jsonb_build_object('success', true, 'reward', v_rep_reward);
END;
$$;
