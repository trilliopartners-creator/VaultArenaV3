/*
  # Security Fix Part 4: Functions & Cleanup
  
  Fix function search paths and drop unused indexes
*/

-- FIX FUNCTION SEARCH PATHS
CREATE OR REPLACE FUNCTION generate_referral_code_simple()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  characters text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  i integer;
BEGIN
  FOR i IN 1..8 LOOP
    code := code || substr(characters, floor(random() * length(characters) + 1)::integer, 1);
  END LOOP;
  RETURN code;
END;
$$;

CREATE OR REPLACE FUNCTION increment_rep(user_id uuid, amount integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE profiles
  SET rep_points = rep_points + amount
  WHERE id = user_id;
END;
$$;

CREATE OR REPLACE FUNCTION increment_vp(user_id uuid, amount integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE profiles
  SET vp_points = vp_points + amount
  WHERE id = user_id;
END;
$$;

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- DROP UNUSED INDEXES
DROP INDEX IF EXISTS idx_matches_is_pinned;
DROP INDEX IF EXISTS idx_cosmetic_items_category;
DROP INDEX IF EXISTS idx_cosmetic_items_rarity;
DROP INDEX IF EXISTS idx_missions_type;
DROP INDEX IF EXISTS idx_profile_banners_rarity;