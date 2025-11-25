/*
  # Create Profile Banner System (NFT-Style)

  1. New Tables
    - `profile_banners` - Collection of available banners
    - `user_banner_inventory` - Banners owned by users
    
  2. Profile Updates
    - Add `active_banner_id` to profiles table
    
  3. Shop Integration
    - Banners can be purchased with REP points
    - System tracks ownership and active selection
    
  4. Security
    - RLS enabled on all tables
    - Users can only equip banners they own
    - Admins can manage banner collection
*/

-- Profile Banners Catalog
CREATE TABLE IF NOT EXISTS profile_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text NOT NULL,
  rarity text NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary', 'mythic')),
  price_rep integer DEFAULT 0,
  is_available boolean DEFAULT true,
  is_default boolean DEFAULT false,
  requires_badge text,
  created_at timestamptz DEFAULT now()
);

-- User Banner Inventory
CREATE TABLE IF NOT EXISTS user_banner_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  banner_id uuid NOT NULL REFERENCES profile_banners(id) ON DELETE CASCADE,
  acquired_at timestamptz DEFAULT now(),
  acquired_via text DEFAULT 'purchase' CHECK (acquired_via IN ('purchase', 'reward', 'gift', 'default')),
  UNIQUE(user_id, banner_id)
);

-- Add active_banner_id to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'active_banner_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN active_banner_id uuid REFERENCES profile_banners(id);
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profile_banners_rarity ON profile_banners(rarity);
CREATE INDEX IF NOT EXISTS idx_profile_banners_available ON profile_banners(is_available);
CREATE INDEX IF NOT EXISTS idx_user_banner_inventory_user ON user_banner_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_user_banner_inventory_banner ON user_banner_inventory(banner_id);
CREATE INDEX IF NOT EXISTS idx_profiles_active_banner ON profiles(active_banner_id);

-- Enable RLS
ALTER TABLE profile_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_banner_inventory ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profile_banners
CREATE POLICY "Anyone can view available banners"
  ON profile_banners FOR SELECT
  USING (is_available = true);

CREATE POLICY "Admins can manage banners"
  ON profile_banners FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'founder')
    )
  );

-- RLS Policies for user_banner_inventory
CREATE POLICY "Users can view own inventory"
  ON user_banner_inventory FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can view others inventory"
  ON user_banner_inventory FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can add to inventory"
  ON user_banner_inventory FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage inventories"
  ON user_banner_inventory FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'founder')
    )
  );

-- Insert default banners
INSERT INTO profile_banners (name, description, image_url, rarity, price_rep, is_default, is_available) VALUES
  (
    'Banner par défaut',
    'Bannière classique disponible pour tous',
    'https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&h=300&fit=crop',
    'common',
    0,
    true,
    true
  ),
  (
    'Gradient Emeraude',
    'Un magnifique dégradé vert émeraude',
    'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&h=300&fit=crop',
    'common',
    100,
    false,
    true
  ),
  (
    'Cyber Neon',
    'Style cyberpunk néon',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&h=300&fit=crop',
    'rare',
    250,
    false,
    true
  ),
  (
    'Gold Prestige',
    'Luxe et prestige en or',
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&h=300&fit=crop',
    'epic',
    500,
    false,
    true
  ),
  (
    'Diamond Elite',
    'Réservé à l''élite',
    'https://images.unsplash.com/photo-1614850715649-1d0106293bd1?w=1200&h=300&fit=crop',
    'legendary',
    1000,
    false,
    true
  );

-- Function to purchase banner
CREATE OR REPLACE FUNCTION purchase_banner(
  p_banner_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_banner_price integer;
  v_user_rep integer;
  v_banner_name text;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  IF EXISTS (SELECT 1 FROM user_banner_inventory WHERE user_id = v_user_id AND banner_id = p_banner_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Banner already owned');
  END IF;
  
  SELECT price_rep, name INTO v_banner_price, v_banner_name
  FROM profile_banners
  WHERE id = p_banner_id AND is_available = true;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Banner not available');
  END IF;
  
  SELECT rep_points INTO v_user_rep FROM profiles WHERE id = v_user_id;
  
  IF v_user_rep < v_banner_price THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient REP points');
  END IF;
  
  UPDATE profiles SET rep_points = rep_points - v_banner_price WHERE id = v_user_id;
  
  INSERT INTO user_banner_inventory (user_id, banner_id, acquired_via)
  VALUES (v_user_id, p_banner_id, 'purchase');
  
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (v_user_id, -v_banner_price, 'purchase', p_banner_id, 'Achat bannière: ' || v_banner_name);
  
  RETURN jsonb_build_object('success', true, 'message', 'Banner purchased successfully');
END;
$$;

-- Function to equip banner
CREATE OR REPLACE FUNCTION equip_banner(
  p_banner_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM user_banner_inventory WHERE user_id = v_user_id AND banner_id = p_banner_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Banner not owned');
  END IF;
  
  UPDATE profiles SET active_banner_id = p_banner_id WHERE id = v_user_id;
  
  RETURN jsonb_build_object('success', true, 'message', 'Banner equipped');
END;
$$;

-- Function to give default banner to all users
DO $$
DECLARE
  default_banner_id uuid;
  user_record RECORD;
BEGIN
  SELECT id INTO default_banner_id FROM profile_banners WHERE is_default = true LIMIT 1;
  
  IF default_banner_id IS NOT NULL THEN
    FOR user_record IN SELECT id FROM profiles WHERE active_banner_id IS NULL LOOP
      INSERT INTO user_banner_inventory (user_id, banner_id, acquired_via)
      VALUES (user_record.id, default_banner_id, 'default')
      ON CONFLICT (user_id, banner_id) DO NOTHING;
      
      UPDATE profiles SET active_banner_id = default_banner_id WHERE id = user_record.id;
    END LOOP;
  END IF;
END $$;

-- Trigger to give default banner to new users
CREATE OR REPLACE FUNCTION give_default_banner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  default_banner_id uuid;
BEGIN
  SELECT id INTO default_banner_id FROM profile_banners WHERE is_default = true LIMIT 1;
  
  IF default_banner_id IS NOT NULL THEN
    INSERT INTO user_banner_inventory (user_id, banner_id, acquired_via)
    VALUES (NEW.id, default_banner_id, 'default');
    
    UPDATE profiles SET active_banner_id = default_banner_id WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_give_default_banner ON profiles;
CREATE TRIGGER trigger_give_default_banner
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION give_default_banner();
