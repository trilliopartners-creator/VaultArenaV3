/*
  # Create Cosmetics Shop & Inventory System

  1. New Tables
    - `cosmetic_items`
      - `id` (uuid, primary key)
      - `item_key` (text, unique) - Unique identifier for item
      - `display_name` (text) - Display name in shop
      - `description` (text) - Item description
      - `category` (text) - avatar_frame, name_color, profile_banner, badge_effect, chat_bubble
      - `rarity` (text) - common, rare, epic, legendary, mythic
      - `rep_cost` (integer) - Cost in REP points
      - `image_url` (text, nullable) - Preview image
      - `css_properties` (jsonb) - CSS properties to apply
      - `is_available` (boolean) - Available for purchase
      - `created_at` (timestamptz)
      
    - `user_inventory`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `item_id` (uuid, foreign key to cosmetic_items)
      - `purchased_at` (timestamptz)
      - `is_equipped` (boolean) - Currently equipped
      - Unique constraint on (user_id, item_id)
      
  2. Security
    - Enable RLS on all tables
    - Users can read all cosmetic items
    - Users can read their own inventory
    - Users can insert to their own inventory (via function)
    - Only admins can manage cosmetic items
    
  3. Functions
    - `purchase_cosmetic` - Purchase item with REP points
    - `equip_cosmetic` - Equip/unequip cosmetic item
*/

-- Cosmetic Items Table
CREATE TABLE IF NOT EXISTS cosmetic_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_key text UNIQUE NOT NULL,
  display_name text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('avatar_frame', 'name_color', 'profile_banner', 'badge_effect', 'chat_bubble', 'profile_theme')),
  rarity text NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary', 'mythic')),
  rep_cost integer NOT NULL DEFAULT 0,
  image_url text,
  css_properties jsonb DEFAULT '{}'::jsonb,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- User Inventory Table
CREATE TABLE IF NOT EXISTS user_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES cosmetic_items(id) ON DELETE CASCADE,
  purchased_at timestamptz DEFAULT now(),
  is_equipped boolean DEFAULT false,
  UNIQUE(user_id, item_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cosmetic_items_category ON cosmetic_items(category);
CREATE INDEX IF NOT EXISTS idx_cosmetic_items_rarity ON cosmetic_items(rarity);
CREATE INDEX IF NOT EXISTS idx_user_inventory_user_id ON user_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_user_inventory_equipped ON user_inventory(user_id, is_equipped) WHERE is_equipped = true;

-- Enable RLS
ALTER TABLE cosmetic_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cosmetic_items
CREATE POLICY "Anyone can view available cosmetic items"
  ON cosmetic_items FOR SELECT
  USING (is_available = true);

CREATE POLICY "Admins can manage cosmetic items"
  ON cosmetic_items FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'founder')
    )
  );

-- RLS Policies for user_inventory
CREATE POLICY "Users can view own inventory"
  ON user_inventory FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own inventory equip status"
  ON user_inventory FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Function to purchase cosmetic item
CREATE OR REPLACE FUNCTION purchase_cosmetic(
  p_item_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_rep_points integer;
  v_item_cost integer;
  v_already_owned boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Check if user already owns item
  SELECT EXISTS(
    SELECT 1 FROM user_inventory
    WHERE user_id = v_user_id AND item_id = p_item_id
  ) INTO v_already_owned;
  
  IF v_already_owned THEN
    RETURN jsonb_build_object('success', false, 'error', 'Item already owned');
  END IF;
  
  -- Get user's REP points
  SELECT rep_points INTO v_rep_points
  FROM profiles
  WHERE id = v_user_id;
  
  -- Get item cost
  SELECT rep_cost INTO v_item_cost
  FROM cosmetic_items
  WHERE id = p_item_id AND is_available = true;
  
  IF v_item_cost IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Item not available');
  END IF;
  
  -- Check if user has enough REP
  IF v_rep_points < v_item_cost THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient REP points');
  END IF;
  
  -- Deduct REP points
  UPDATE profiles
  SET rep_points = rep_points - v_item_cost
  WHERE id = v_user_id;
  
  -- Add to inventory
  INSERT INTO user_inventory (user_id, item_id, is_equipped)
  VALUES (v_user_id, p_item_id, false);
  
  RETURN jsonb_build_object('success', true, 'message', 'Purchase successful');
END;
$$;

-- Function to equip/unequip cosmetic
CREATE OR REPLACE FUNCTION equip_cosmetic(
  p_item_id uuid,
  p_equip boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_category text;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Get item category
  SELECT ci.category INTO v_category
  FROM cosmetic_items ci
  JOIN user_inventory ui ON ui.item_id = ci.id
  WHERE ui.user_id = v_user_id AND ui.item_id = p_item_id;
  
  IF v_category IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Item not in inventory');
  END IF;
  
  IF p_equip THEN
    -- Unequip all items in same category
    UPDATE user_inventory ui
    SET is_equipped = false
    FROM cosmetic_items ci
    WHERE ui.item_id = ci.id
    AND ui.user_id = v_user_id
    AND ci.category = v_category;
    
    -- Equip the selected item
    UPDATE user_inventory
    SET is_equipped = true
    WHERE user_id = v_user_id AND item_id = p_item_id;
  ELSE
    -- Unequip the item
    UPDATE user_inventory
    SET is_equipped = false
    WHERE user_id = v_user_id AND item_id = p_item_id;
  END IF;
  
  RETURN jsonb_build_object('success', true, 'message', 'Cosmetic updated');
END;
$$;

-- Insert starter cosmetic items
INSERT INTO cosmetic_items (item_key, display_name, description, category, rarity, rep_cost, css_properties, is_available) VALUES
  ('frame_classic', 'Classic Frame', 'Simple golden frame for your avatar', 'avatar_frame', 'common', 50, '{"border": "2px solid #EAB308", "borderRadius": "50%"}'::jsonb, true),
  ('frame_electric', 'Electric Frame', 'Animated electric border', 'avatar_frame', 'rare', 150, '{"border": "3px solid #3B82F6", "boxShadow": "0 0 10px #3B82F6", "animation": "pulse 2s infinite"}'::jsonb, true),
  ('frame_fire', 'Fire Frame', 'Blazing fire border effect', 'avatar_frame', 'epic', 300, '{"border": "3px solid #F59E0B", "boxShadow": "0 0 15px #F59E0B, 0 0 30px #EF4444"}'::jsonb, true),
  ('frame_diamond', 'Diamond Frame', 'Legendary diamond frame', 'avatar_frame', 'legendary', 500, '{"border": "4px solid #A78BFA", "boxShadow": "0 0 20px #A78BFA, 0 0 40px #8B5CF6"}'::jsonb, true),
  
  ('color_gold', 'Golden Name', 'Make your name shine in gold', 'name_color', 'rare', 100, '{"color": "#EAB308", "fontWeight": "bold"}'::jsonb, true),
  ('color_cyan', 'Cyan Glow', 'Glowing cyan username', 'name_color', 'rare', 100, '{"color": "#06B6D4", "textShadow": "0 0 10px #06B6D4"}'::jsonb, true),
  ('color_rainbow', 'Rainbow Name', 'Animated rainbow text', 'name_color', 'epic', 250, '{"background": "linear-gradient(90deg, #EF4444, #F59E0B, #EAB308, #22C55E, #3B82F6, #A78BFA)", "backgroundClip": "text", "WebkitBackgroundClip": "text", "WebkitTextFillColor": "transparent"}'::jsonb, true),
  
  ('banner_vault', 'Vault Champion', 'Exclusive Vault champion banner', 'profile_banner', 'epic', 350, '{"background": "linear-gradient(135deg, #EAB308 0%, #F59E0B 100%)"}'::jsonb, true),
  ('banner_cosmic', 'Cosmic Banner', 'Mystical cosmic background', 'profile_banner', 'legendary', 600, '{"background": "linear-gradient(135deg, #1E1B4B 0%, #7C3AED 50%, #EC4899 100%)"}'::jsonb, true),
  
  ('badge_glow_gold', 'Gold Badge Glow', 'Golden glow effect on badges', 'badge_effect', 'rare', 120, '{"boxShadow": "0 0 15px #EAB308"}'::jsonb, true),
  ('badge_glow_blue', 'Blue Badge Glow', 'Electric blue glow on badges', 'badge_effect', 'rare', 120, '{"boxShadow": "0 0 15px #3B82F6"}'::jsonb, true),
  
  ('theme_dark_gold', 'Dark Gold Theme', 'Premium dark theme with gold accents', 'profile_theme', 'epic', 400, '{"primary": "#EAB308", "secondary": "#1E293B", "accent": "#F59E0B"}'::jsonb, true),
  ('theme_neon', 'Neon Theme', 'Futuristic neon profile theme', 'profile_theme', 'legendary', 750, '{"primary": "#06B6D4", "secondary": "#0F172A", "accent": "#EC4899"}'::jsonb, true);
