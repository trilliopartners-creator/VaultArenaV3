/*
  # Fix Security Issues - Foreign Key Indexes
  
  1. Problème
    - Plusieurs tables ont des foreign keys sans index
    - Cela cause des problèmes de performance sur les requêtes
  
  2. Solution
    - Créer des index sur toutes les colonnes de foreign keys
    - Améliore drastiquement les performances des jointures
  
  3. Tables concernées
    - friendships (requested_by, user_id_2)
    - matches (created_by_user_id)
    - profiles (referred_by)
    - referral_codes (user_id)
    - user_achievements (achievement_id)
    - user_badges (badge_id, granted_by_user_id)
    - vp_transfers (from_user_id, to_user_id)
*/

-- Créer les index manquants pour les foreign keys

-- Table friendships
CREATE INDEX IF NOT EXISTS idx_friendships_requested_by 
ON friendships(requested_by);

CREATE INDEX IF NOT EXISTS idx_friendships_user_id_2 
ON friendships(user_id_2);

-- Table matches
CREATE INDEX IF NOT EXISTS idx_matches_created_by_user_id 
ON matches(created_by_user_id);

-- Table profiles
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by 
ON profiles(referred_by);

-- Table referral_codes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id 
ON referral_codes(user_id);

-- Table user_achievements
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement_id 
ON user_achievements(achievement_id);

-- Table user_badges
CREATE INDEX IF NOT EXISTS idx_user_badges_badge_id 
ON user_badges(badge_id);

CREATE INDEX IF NOT EXISTS idx_user_badges_granted_by_user_id 
ON user_badges(granted_by_user_id);

-- Table vp_transfers
CREATE INDEX IF NOT EXISTS idx_vp_transfers_from_user_id 
ON vp_transfers(from_user_id);

CREATE INDEX IF NOT EXISTS idx_vp_transfers_to_user_id 
ON vp_transfers(to_user_id);
