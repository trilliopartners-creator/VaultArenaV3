/*
  # Fix Security Issues - Function Search Path Security
  
  1. Problème
    - Les fonctions ont un search_path mutable
    - Risque de sécurité (fonction injection attacks)
  
  2. Solution
    - DROP et recréer les fonctions avec SET search_path = ''
    - Force l'utilisation de noms qualifiés (schema.table)
    - Élimine les risques d'injection
  
  3. Fonctions concernées
    - update_updated_at_column
    - increment_rep
    - increment_vt
    - increment_vp
    - generate_referral_code
    - list_orphan_users
    - auth_system_status
    - recent_signups
    - update_page_headers_updated_at
*/

-- DROP et recréer avec search_path sécurisé

-- Fonction: update_updated_at_column
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
CREATE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Fonction: increment_rep
DROP FUNCTION IF EXISTS public.increment_rep(uuid, integer, text) CASCADE;
CREATE FUNCTION public.increment_rep(
  target_user_id uuid,
  amount integer,
  reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET rep_points = rep_points + amount
  WHERE id = target_user_id;
END;
$$;

-- Fonction: increment_vt
DROP FUNCTION IF EXISTS public.increment_vt(uuid, integer) CASCADE;
CREATE FUNCTION public.increment_vt(
  target_user_id uuid,
  amount integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET vt_points = vt_points + amount
  WHERE id = target_user_id;
END;
$$;

-- Fonction: increment_vp
DROP FUNCTION IF EXISTS public.increment_vp(uuid, integer, text) CASCADE;
CREATE FUNCTION public.increment_vp(
  target_user_id uuid,
  amount integer,
  reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET vp_points = vp_points + amount
  WHERE id = target_user_id;
END;
$$;

-- Fonction: generate_referral_code
DROP FUNCTION IF EXISTS public.generate_referral_code() CASCADE;
CREATE FUNCTION public.generate_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- Fonction: list_orphan_users
DROP FUNCTION IF EXISTS public.list_orphan_users() CASCADE;
CREATE FUNCTION public.list_orphan_users()
RETURNS TABLE(user_id uuid, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT au.id, au.email
  FROM auth.users au
  LEFT JOIN public.profiles p ON au.id = p.id
  WHERE p.id IS NULL;
END;
$$;

-- Fonction: auth_system_status
DROP FUNCTION IF EXISTS public.auth_system_status() CASCADE;
CREATE FUNCTION public.auth_system_status()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'total_users', (SELECT count(*) FROM auth.users),
    'total_profiles', (SELECT count(*) FROM public.profiles),
    'orphan_users', (SELECT count(*) FROM auth.users au LEFT JOIN public.profiles p ON au.id = p.id WHERE p.id IS NULL)
  ) INTO result;
  RETURN result;
END;
$$;

-- Fonction: recent_signups
DROP FUNCTION IF EXISTS public.recent_signups(integer) CASCADE;
CREATE FUNCTION public.recent_signups(days_ago integer DEFAULT 7)
RETURNS TABLE(
  user_id uuid,
  email text,
  created_at timestamptz,
  has_profile boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    au.id,
    au.email,
    au.created_at,
    (p.id IS NOT NULL) as has_profile
  FROM auth.users au
  LEFT JOIN public.profiles p ON au.id = p.id
  WHERE au.created_at >= now() - (days_ago || ' days')::interval
  ORDER BY au.created_at DESC;
END;
$$;

-- Fonction: update_page_headers_updated_at
DROP FUNCTION IF EXISTS public.update_page_headers_updated_at() CASCADE;
CREATE FUNCTION public.update_page_headers_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recréer les triggers qui dépendent de ces fonctions
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_page_headers_updated_at_trigger
  BEFORE UPDATE ON public.page_headers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_page_headers_updated_at();
