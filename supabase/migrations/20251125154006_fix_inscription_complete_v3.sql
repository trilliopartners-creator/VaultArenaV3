/*
  # Fix Complete Inscription System - Version 3

  ## Issues Fixed
  1. Referral code format inconsistency (uppercase vs lowercase)
  2. Profile creation sometimes fails
  3. Auth trigger conflicts
  4. Banner attribution timing issues
  
  ## Solutions
  1. Standardize ALL referral codes to lowercase, no dash
  2. Simplify handle_new_user() trigger
  3. Ensure profile created BEFORE other triggers
  4. Fix banner default attribution
*/

-- Drop existing conflicting triggers and functions
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS trigger_create_referral_link ON profiles;
DROP TRIGGER IF EXISTS trigger_give_default_banner ON profiles;

DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS generate_referral_code(text) CASCADE;
DROP FUNCTION IF EXISTS generate_referral_code_new(text) CASCADE;

-- Create simple lowercase referral code generator
CREATE OR REPLACE FUNCTION generate_referral_code_simple(p_username text)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_code text;
  v_counter integer := 0;
BEGIN
  -- Simple: username in lowercase, alphanumeric only
  v_code := lower(regexp_replace(p_username, '[^a-zA-Z0-9]', '', 'g'));
  
  -- Ensure unique by adding number if needed
  WHILE EXISTS (SELECT 1 FROM profiles WHERE referral_code = v_code) OR 
        EXISTS (SELECT 1 FROM referral_links WHERE referral_code = v_code) LOOP
    v_counter := v_counter + 1;
    v_code := lower(regexp_replace(p_username, '[^a-zA-Z0-9]', '', 'g')) || v_counter::text;
  END LOOP;
  
  RETURN v_code;
END;
$$;

-- Main function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_username text;
  v_display_name text;
  v_email text;
  v_referral_code text;
  v_default_banner_id uuid;
BEGIN
  -- Extract data from auth metadata
  v_username := NEW.raw_user_meta_data->>'username';
  v_display_name := COALESCE(NEW.raw_user_meta_data->>'display_name', v_username);
  v_email := NEW.email;

  -- Generate unique referral code
  v_referral_code := generate_referral_code_simple(v_username);

  -- Get default banner
  SELECT id INTO v_default_banner_id
  FROM profile_banners
  WHERE is_default = true
  LIMIT 1;

  -- Insert profile with all data at once
  INSERT INTO profiles (
    id,
    username,
    display_name,
    email,
    referral_code,
    active_banner_id,
    role,
    vt_points,
    rep_points,
    total_wins,
    total_losses,
    current_streak,
    best_streak,
    total_referral_earnings
  ) VALUES (
    NEW.id,
    v_username,
    v_display_name,
    v_email,
    v_referral_code,
    v_default_banner_id,
    'user',
    0,
    0,
    0,
    0,
    0,
    0,
    0
  );

  -- Create referral link
  INSERT INTO referral_links (user_id, referral_code)
  VALUES (NEW.id, v_referral_code)
  ON CONFLICT (user_id) DO NOTHING;

  -- Give default banner if exists
  IF v_default_banner_id IS NOT NULL THEN
    INSERT INTO user_banner_inventory (user_id, banner_id, acquired_via)
    VALUES (NEW.id, v_default_banner_id, 'default')
    ON CONFLICT (user_id, banner_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Fix existing users' referral codes to lowercase
UPDATE profiles
SET referral_code = lower(regexp_replace(username, '[^a-zA-Z0-9]', '', 'g'))
WHERE referral_code IS NULL 
   OR referral_code LIKE '%-%';

-- Sync referral_links with profiles
INSERT INTO referral_links (user_id, referral_code)
SELECT id, referral_code
FROM profiles
WHERE referral_code IS NOT NULL
ON CONFLICT (user_id) DO UPDATE
SET referral_code = EXCLUDED.referral_code;

-- Update referral_links to match profiles
UPDATE referral_links rl
SET referral_code = p.referral_code
FROM profiles p
WHERE rl.user_id = p.id
  AND rl.referral_code != p.referral_code;

-- Ensure all users have default banner
DO $$
DECLARE
  v_default_banner_id uuid;
  v_user_record RECORD;
BEGIN
  SELECT id INTO v_default_banner_id
  FROM profile_banners
  WHERE is_default = true
  LIMIT 1;

  IF v_default_banner_id IS NOT NULL THEN
    FOR v_user_record IN 
      SELECT id FROM profiles WHERE active_banner_id IS NULL
    LOOP
      INSERT INTO user_banner_inventory (user_id, banner_id, acquired_via)
      VALUES (v_user_record.id, v_default_banner_id, 'default')
      ON CONFLICT (user_id, banner_id) DO NOTHING;

      UPDATE profiles
      SET active_banner_id = v_default_banner_id
      WHERE id = v_user_record.id;
    END LOOP;
  END IF;
END $$;
