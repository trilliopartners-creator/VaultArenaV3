/*
  # Security Fix Part 1: Missing Indexes
  
  Add all missing foreign key indexes for performance
*/

CREATE INDEX IF NOT EXISTS idx_creator_prediction_comments_user_id 
  ON creator_prediction_comments(user_id);

CREATE INDEX IF NOT EXISTS idx_creator_prediction_likes_user_id 
  ON creator_prediction_likes(user_id);

CREATE INDEX IF NOT EXISTS idx_creator_predictions_validated_by_user_id 
  ON creator_predictions(validated_by_user_id);

CREATE INDEX IF NOT EXISTS idx_referral_commissions_conversion_id 
  ON referral_commissions(conversion_id);

CREATE INDEX IF NOT EXISTS idx_referral_payouts_processed_by 
  ON referral_payouts(processed_by);

CREATE INDEX IF NOT EXISTS idx_user_inventory_item_id 
  ON user_inventory(item_id);

CREATE INDEX IF NOT EXISTS idx_user_missions_mission_id 
  ON user_missions(mission_id);