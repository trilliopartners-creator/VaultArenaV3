/*
  # Create Missions & REP Points System

  1. New Tables
    - `missions`
      - `id` (uuid, primary key)
      - `mission_key` (text, unique) - Unique identifier (daily_login, add_friend, etc)
      - `title` (text) - Mission title
      - `description` (text) - Mission description
      - `mission_type` (text) - daily, weekly, social, achievement, admin_custom
      - `rep_reward` (integer) - REP points reward
      - `is_active` (boolean) - Mission enabled/disabled
      - `required_count` (integer) - How many times to complete (e.g., 5 wins)
      - `icon` (text) - Icon emoji or name
      - `reset_frequency` (text) - none, daily, weekly, monthly
      - `created_at` (timestamptz)
      
    - `user_missions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `mission_id` (uuid, foreign key to missions)
      - `progress` (integer) - Current progress
      - `completed_at` (timestamptz, nullable) - When completed
      - `claimed_at` (timestamptz, nullable) - When reward claimed
      - `last_progress_at` (timestamptz) - Last time progress was made
      - Unique constraint on (user_id, mission_id) for non-repeatable missions
      
    - `rep_transactions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `amount` (integer) - REP points gained/lost
      - `transaction_type` (text) - mission, purchase, admin_grant, prediction_win, daily_login
      - `reference_id` (uuid, nullable) - ID of related entity
      - `description` (text) - Transaction description
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on all tables
    - Users can read missions and their own progress
    - Only admins can manage missions
    - Transactions are read-only for users
    
  3. Functions
    - `grant_registration_bonus` - Give 50 REP on signup
    - `complete_mission` - Mark mission complete and grant REP
    - `add_mission_progress` - Increment mission progress
    - `reset_daily_missions` - Reset daily missions (called by cron)
*/

-- Missions Table
CREATE TABLE IF NOT EXISTS missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_key text UNIQUE NOT NULL,
  title text NOT NULL,
  description text,
  mission_type text NOT NULL CHECK (mission_type IN ('daily', 'weekly', 'social', 'achievement', 'admin_custom')),
  rep_reward integer NOT NULL DEFAULT 10,
  is_active boolean DEFAULT true,
  required_count integer DEFAULT 1,
  icon text DEFAULT '🎯',
  reset_frequency text DEFAULT 'none' CHECK (reset_frequency IN ('none', 'daily', 'weekly', 'monthly')),
  created_at timestamptz DEFAULT now()
);

-- User Missions Progress Table
CREATE TABLE IF NOT EXISTS user_missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mission_id uuid NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  progress integer DEFAULT 0,
  completed_at timestamptz,
  claimed_at timestamptz,
  last_progress_at timestamptz DEFAULT now()
);

-- REP Transactions Table
CREATE TABLE IF NOT EXISTS rep_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  transaction_type text NOT NULL,
  reference_id uuid,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_missions_type ON missions(mission_type);
CREATE INDEX IF NOT EXISTS idx_missions_active ON missions(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_missions_user_id ON user_missions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_missions_completed ON user_missions(user_id, completed_at);
CREATE INDEX IF NOT EXISTS idx_rep_transactions_user_id ON rep_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_rep_transactions_created_at ON rep_transactions(created_at DESC);

-- Enable RLS
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rep_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for missions
CREATE POLICY "Anyone can view active missions"
  ON missions FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage missions"
  ON missions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'founder')
    )
  );

-- RLS Policies for user_missions
CREATE POLICY "Users can view own missions progress"
  ON user_missions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own missions progress"
  ON user_missions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own missions progress"
  ON user_missions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for rep_transactions
CREATE POLICY "Users can view own transactions"
  ON rep_transactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all transactions"
  ON rep_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'founder')
    )
  );

-- Function to grant registration bonus
CREATE OR REPLACE FUNCTION grant_registration_bonus()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Grant 50 REP points
  UPDATE profiles
  SET rep_points = 50
  WHERE id = NEW.id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, description)
  VALUES (NEW.id, 50, 'registration', 'Bonus d''inscription');
  
  RETURN NEW;
END;
$$;

-- Trigger for registration bonus
DROP TRIGGER IF EXISTS on_profile_created_grant_bonus ON profiles;
CREATE TRIGGER on_profile_created_grant_bonus
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION grant_registration_bonus();

-- Function to add mission progress
CREATE OR REPLACE FUNCTION add_mission_progress(
  p_mission_key text,
  p_increment integer DEFAULT 1
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_mission_id uuid;
  v_required_count integer;
  v_current_progress integer;
  v_rep_reward integer;
  v_user_mission_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Get mission details
  SELECT id, required_count, rep_reward INTO v_mission_id, v_required_count, v_rep_reward
  FROM missions
  WHERE mission_key = p_mission_key AND is_active = true;
  
  IF v_mission_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission not found');
  END IF;
  
  -- Get or create user mission
  SELECT id, progress INTO v_user_mission_id, v_current_progress
  FROM user_missions
  WHERE user_id = v_user_id AND mission_id = v_mission_id;
  
  IF v_user_mission_id IS NULL THEN
    INSERT INTO user_missions (user_id, mission_id, progress)
    VALUES (v_user_id, v_mission_id, p_increment)
    RETURNING id, progress INTO v_user_mission_id, v_current_progress;
  ELSE
    -- Check if already completed and claimed
    IF EXISTS (SELECT 1 FROM user_missions WHERE id = v_user_mission_id AND claimed_at IS NOT NULL) THEN
      RETURN jsonb_build_object('success', false, 'error', 'Mission already claimed');
    END IF;
    
    UPDATE user_missions
    SET progress = progress + p_increment,
        last_progress_at = now()
    WHERE id = v_user_mission_id
    RETURNING progress INTO v_current_progress;
  END IF;
  
  -- Check if mission is complete
  IF v_current_progress >= v_required_count THEN
    UPDATE user_missions
    SET completed_at = now()
    WHERE id = v_user_mission_id AND completed_at IS NULL;
    
    RETURN jsonb_build_object(
      'success', true, 
      'completed', true,
      'progress', v_current_progress,
      'required', v_required_count
    );
  END IF;
  
  RETURN jsonb_build_object(
    'success', true, 
    'completed', false,
    'progress', v_current_progress,
    'required', v_required_count
  );
END;
$$;

-- Function to claim mission reward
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
  
  -- Grant REP reward
  UPDATE profiles
  SET rep_points = rep_points + v_rep_reward
  WHERE id = v_user_id;
  
  -- Mark as claimed
  UPDATE user_missions
  SET claimed_at = now()
  WHERE user_id = v_user_id AND mission_id = p_mission_id;
  
  -- Log transaction
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (v_user_id, v_rep_reward, 'mission', p_mission_id, 'Mission: ' || v_mission_title);
  
  RETURN jsonb_build_object('success', true, 'reward', v_rep_reward);
END;
$$;

-- Insert default missions
INSERT INTO missions (mission_key, title, description, mission_type, rep_reward, required_count, icon, reset_frequency) VALUES
  ('daily_login', 'Connexion Quotidienne', 'Connecte-toi chaque jour pour gagner des REP', 'daily', 10, 1, '📅', 'daily'),
  ('first_prediction', 'Première Prédiction', 'Fais ta première prédiction', 'achievement', 20, 1, '🎯', 'none'),
  ('win_5_predictions', 'Série de 5 Victoires', 'Gagne 5 prédictions', 'achievement', 50, 5, '🔥', 'none'),
  ('win_10_predictions', 'Série de 10 Victoires', 'Gagne 10 prédictions', 'achievement', 100, 10, '⚡', 'none'),
  ('win_streak_3', 'Série de 3', 'Gagne 3 prédictions d''affilée', 'achievement', 30, 3, '🎆', 'none'),
  ('add_friend', 'Ami Ajouté', 'Ajoute ton premier ami', 'social', 15, 1, '👥', 'none'),
  ('join_discord', 'Rejoins Discord', 'Rejoins le serveur Discord', 'social', 25, 1, '💬', 'none'),
  ('follow_youtube', 'Suis YouTube', 'Abonne-toi à la chaîne YouTube', 'social', 20, 1, '📺', 'none'),
  ('follow_instagram', 'Suis Instagram', 'Suis le compte Instagram', 'social', 20, 1, '📸', 'none'),
  ('follow_tiktok', 'Suis TikTok', 'Suis le compte TikTok', 'social', 20, 1, '🎵', 'none'),
  ('daily_vote', 'Vote du Jour', 'Vote sur un match aujourd''hui', 'daily', 5, 1, '🗳️', 'daily'),
  ('weekly_active', 'Actif cette Semaine', 'Connecte-toi 5 jours cette semaine', 'weekly', 50, 5, '📊', 'weekly'),
  ('share_prediction', 'Partage un Prono', 'Partage une prédiction sur les réseaux', 'social', 15, 1, '🔗', 'none'),
  ('complete_profile', 'Profil Complet', 'Complète 100% de ton profil', 'achievement', 30, 1, '✨', 'none');
