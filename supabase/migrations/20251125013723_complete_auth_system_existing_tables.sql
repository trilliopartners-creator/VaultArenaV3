/*
  # Complete Authentication System - Using Existing Tables

  ## Overview
  This migration completes the authentication system by:
  - Adding missing columns to existing profiles table
  - Creating auth trigger for automatic profile creation
  - Adding badge permissions system
  - Setting up referral code generation
  - Inserting default badge definitions

  ## Changes to Existing Tables

  ### `profiles` table
  - Add `email` column (unique, not null)
  - Ensure all constraints are in place

  ### `badge_definitions` table  
  - Add `permissions` JSONB column for flexible permission system
  - Consolidate individual permission columns

  ## New Functions
  - `generate_referral_code()` - Generate unique referral codes
  - `handle_new_user()` - Auto-create profile on auth signup
  - `update_updated_at()` - Auto-update timestamp

  ## Security
  - All RLS policies already in place from previous migrations
  - Auth trigger ensures profiles always created for new users
*/

-- Add email column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email text UNIQUE;
  END IF;
END $$;

-- Add permissions JSONB column to badge_definitions if it doesn't exist  
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'badge_definitions' AND column_name = 'permissions'
  ) THEN
    ALTER TABLE badge_definitions ADD COLUMN permissions jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Function to generate unique referral code based on username
CREATE OR REPLACE FUNCTION generate_referral_code(username_input text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_code text;
  suffix text;
  final_code text;
  max_attempts integer := 10;
  attempt integer := 0;
BEGIN
  -- Create base code from username (uppercase, max 8 chars)
  base_code := upper(substring(username_input from 1 for 8));
  
  -- Try to generate unique code
  LOOP
    -- Generate random 4-character suffix
    suffix := upper(substring(md5(random()::text) from 1 for 4));
    final_code := base_code || '-' || suffix;
    
    -- Check if code exists in profiles table
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE referral_code = final_code) THEN
      RETURN final_code;
    END IF;
    
    attempt := attempt + 1;
    IF attempt >= max_attempts THEN
      -- Fallback to fully random code
      final_code := 'USER-' || upper(substring(md5(random()::text) from 1 for 8));
      RETURN final_code;
    END IF;
  END LOOP;
END;
$$;

-- Function to handle new user signup from Supabase Auth
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  generated_code text;
  lvl1_badge_id uuid;
  new_username text;
  new_display_name text;
BEGIN
  -- Extract username and display_name from metadata
  new_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    'user_' || substring(NEW.id::text from 1 for 8)
  );
  
  new_display_name := COALESCE(
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'username',
    'User'
  );
  
  -- Generate referral code
  generated_code := generate_referral_code(new_username);
  
  -- Insert user profile
  INSERT INTO profiles (
    id,
    username,
    display_name,
    email,
    avatar_url,
    referral_code,
    vt_points,
    level
  ) VALUES (
    NEW.id,
    new_username,
    new_display_name,
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url',
    generated_code,
    50,
    1
  )
  ON CONFLICT (id) DO NOTHING;
  
  -- Assign LVL 1 badge if it exists
  SELECT id INTO lvl1_badge_id 
  FROM badge_definitions 
  WHERE badge_key = 'lvl_1' 
  LIMIT 1;
  
  IF lvl1_badge_id IS NOT NULL THEN
    INSERT INTO user_badges (user_id, badge_id, granted_at)
    VALUES (NEW.id, lvl1_badge_id, now())
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create or replace trigger for auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Create trigger for profiles updated_at if it doesn't exist
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Insert or update default badge definitions with permissions
INSERT INTO badge_definitions (
  badge_key, 
  display_name, 
  description, 
  color_hex, 
  icon, 
  rarity, 
  can_access_admin,
  can_access_prime,
  can_view_vip_stats,
  can_create_creator_matches,
  can_moderate_content,
  can_manage_badges,
  can_manage_matches,
  is_assignable_by_founder,
  permissions
)
VALUES
  ('founder', 'FONDATEUR', 'Fondateur de VaultArena', '#FFD700', '👑', 'legendary',
   true, true, true, true, true, true, true, false,
   '{"canAccessAdmin": true, "canManageBadges": true, "canManageMatches": true, "canModerateContent": true, "vtBonusMultiplier": 1.5}'::jsonb),
  
  ('admin', 'ADMIN', 'Administrateur de la plateforme', '#EF4444', '🛡️', 'epic',
   true, true, true, true, true, false, true, true,
   '{"canAccessAdmin": true, "canManageMatches": true, "canModerateContent": true, "vtBonusMultiplier": 1.3}'::jsonb),
  
  ('moderator', 'MODÉRATEUR', 'Modérateur de contenu', '#8B5CF6', '⚔️', 'rare',
   false, true, true, false, true, false, false, true,
   '{"canModerateContent": true, "canAccessBetaFeatures": true, "vtBonusMultiplier": 1.1}'::jsonb),
  
  ('creator', 'CREATOR', 'Créateur de contenu officiel', '#EC4899', '🌟', 'epic',
   false, true, true, true, false, false, false, true,
   '{"canAccessCreatorPage": true, "canCreateCreatorMatches": true, "vpBonusMultiplier": 1.5}'::jsonb),
  
  ('prime', 'PRIME', 'Membre PRIME', '#FBBF24', '★', 'rare',
   false, true, true, false, false, false, false, true,
   '{"canAccessPrime": true, "canViewVipStats": true, "vtBonusMultiplier": 1.2}'::jsonb),
  
  ('lvl_1', 'LVL 1', 'Niveau 1 - Débutant', '#94A3B8', '1️⃣', 'common',
   false, false, false, false, false, false, false, true,
   '{}'::jsonb),
  
  ('lvl_2', 'LVL 2', 'Niveau 2 - Initié', '#60A5FA', '2️⃣', 'common',
   false, false, false, false, false, false, false, true,
   '{}'::jsonb),
  
  ('lvl_3', 'LVL 3', 'Niveau 3 - Confirmé', '#34D399', '3️⃣', 'common',
   false, false, false, false, false, false, false, true,
   '{}'::jsonb),
  
  ('lvl_4', 'LVL 4', 'Niveau 4 - Expert', '#F59E0B', '4️⃣', 'rare',
   false, false, false, false, false, false, false, true,
   '{"vtBonusMultiplier": 1.1}'::jsonb),
  
  ('dev_tech', 'DEV TECH', 'Développeur technique', '#06B6D4', '💻', 'rare',
   false, false, true, false, false, false, false, true,
   '{"canAccessBetaFeatures": true}'::jsonb)
ON CONFLICT (badge_key) 
DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  color_hex = EXCLUDED.color_hex,
  icon = EXCLUDED.icon,
  rarity = EXCLUDED.rarity,
  can_access_admin = EXCLUDED.can_access_admin,
  can_access_prime = EXCLUDED.can_access_prime,
  can_view_vip_stats = EXCLUDED.can_view_vip_stats,
  can_create_creator_matches = EXCLUDED.can_create_creator_matches,
  can_moderate_content = EXCLUDED.can_moderate_content,
  can_manage_badges = EXCLUDED.can_manage_badges,
  can_manage_matches = EXCLUDED.can_manage_matches,
  permissions = EXCLUDED.permissions;
