/*
  # Create Complete Referral/Affiliation System

  1. Tables Created
    - referral_links, referral_clicks, referral_conversions
    - referral_commissions, referral_payouts
    
  2. Profile Updates
    - Add referral_code, referred_by, total_referral_earnings
    
  3. Functions & Triggers
    - Auto-generate referral codes
    - Track clicks and conversions
    - Award REP rewards
*/

-- Add referral fields to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'referral_code'
  ) THEN
    ALTER TABLE profiles ADD COLUMN referral_code text UNIQUE;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'referred_by'
  ) THEN
    ALTER TABLE profiles ADD COLUMN referred_by uuid REFERENCES profiles(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'total_referral_earnings'
  ) THEN
    ALTER TABLE profiles ADD COLUMN total_referral_earnings integer DEFAULT 0;
  END IF;
END $$;

-- Referral Links Table
CREATE TABLE IF NOT EXISTS referral_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referral_code text NOT NULL UNIQUE,
  total_clicks integer DEFAULT 0,
  total_conversions integer DEFAULT 0,
  total_earnings integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

CREATE TABLE IF NOT EXISTS referral_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_link_id uuid NOT NULL REFERENCES referral_links(id) ON DELETE CASCADE,
  ip_address text,
  user_agent text,
  referrer_url text,
  clicked_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS referral_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversion_type text NOT NULL CHECK (conversion_type IN ('signup', 'first_prediction', 'prime_purchase', 'shop_purchase')),
  commission_amount integer NOT NULL DEFAULT 0,
  status text DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
  converted_at timestamptz DEFAULT now(),
  UNIQUE(referred_user_id)
);

CREATE TABLE IF NOT EXISTS referral_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversion_id uuid REFERENCES referral_conversions(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  commission_type text NOT NULL,
  status text DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS referral_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  payment_method text,
  payment_details text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  requested_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id),
  notes text
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_referral_links_user ON referral_links(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_links_code ON referral_links(referral_code);
CREATE INDEX IF NOT EXISTS idx_referral_clicks_link ON referral_clicks(referral_link_id);
CREATE INDEX IF NOT EXISTS idx_referral_conversions_referrer ON referral_conversions(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referral_commissions_user ON referral_commissions(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_user ON referral_payouts(user_id);

-- Enable RLS
ALTER TABLE referral_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_payouts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users view own referral link" ON referral_links FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins view all links" ON referral_links FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));

CREATE POLICY "Users view own clicks" ON referral_clicks FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM referral_links WHERE referral_links.id = referral_clicks.referral_link_id AND referral_links.user_id = auth.uid()));
CREATE POLICY "Admins view all clicks" ON referral_clicks FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));

CREATE POLICY "Users view own conversions" ON referral_conversions FOR SELECT TO authenticated USING (referrer_id = auth.uid() OR referred_user_id = auth.uid());
CREATE POLICY "Admins view all conversions" ON referral_conversions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));

CREATE POLICY "Users view own commissions" ON referral_commissions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins view all commissions" ON referral_commissions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));

CREATE POLICY "Users view own payouts" ON referral_payouts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users create payout requests" ON referral_payouts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins view all payouts" ON referral_payouts FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));
CREATE POLICY "Admins update payouts" ON referral_payouts FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'founder')));

-- Function to generate referral code
CREATE OR REPLACE FUNCTION generate_referral_code_new(p_username text)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_code text;
  v_counter integer := 0;
BEGIN
  v_code := LOWER(REGEXP_REPLACE(p_username, '[^a-zA-Z0-9]', '', 'g'));
  
  WHILE EXISTS (SELECT 1 FROM referral_links WHERE referral_code = v_code) LOOP
    v_counter := v_counter + 1;
    v_code := LOWER(REGEXP_REPLACE(p_username, '[^a-zA-Z0-9]', '', 'g')) || v_counter::text;
  END LOOP;
  
  RETURN v_code;
END;
$$;

-- Function to create referral link on signup
CREATE OR REPLACE FUNCTION create_referral_link_on_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text;
BEGIN
  v_code := generate_referral_code_new(NEW.username);
  
  UPDATE profiles SET referral_code = v_code WHERE id = NEW.id;
  
  INSERT INTO referral_links (user_id, referral_code)
  VALUES (NEW.id, v_code)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_create_referral_link ON profiles;
CREATE TRIGGER trigger_create_referral_link
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_referral_link_on_signup();

-- Function to track referral click
CREATE OR REPLACE FUNCTION track_referral_click(
  p_referral_code text,
  p_ip_address text DEFAULT NULL,
  p_user_agent text DEFAULT NULL,
  p_referrer_url text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_link_id uuid;
BEGIN
  SELECT id INTO v_link_id
  FROM referral_links
  WHERE referral_code = p_referral_code AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid referral code');
  END IF;
  
  INSERT INTO referral_clicks (referral_link_id, ip_address, user_agent, referrer_url)
  VALUES (v_link_id, p_ip_address, p_user_agent, p_referrer_url);
  
  UPDATE referral_links SET total_clicks = total_clicks + 1 WHERE id = v_link_id;
  
  RETURN jsonb_build_object('success', true, 'referral_code', p_referral_code);
END;
$$;

-- Function to process referral conversion
CREATE OR REPLACE FUNCTION process_referral_conversion(
  p_referred_user_id uuid,
  p_referral_code text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_referrer_id uuid;
  v_commission integer := 50;
  v_conversion_id uuid;
BEGIN
  IF p_referral_code IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No referral code');
  END IF;
  
  SELECT user_id INTO v_referrer_id FROM referral_links WHERE referral_code = p_referral_code;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid referral code');
  END IF;
  
  IF v_referrer_id = p_referred_user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot refer yourself');
  END IF;
  
  IF EXISTS (SELECT 1 FROM referral_conversions WHERE referred_user_id = p_referred_user_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'User already referred');
  END IF;
  
  UPDATE profiles SET referred_by = v_referrer_id WHERE id = p_referred_user_id;
  
  INSERT INTO referral_conversions (referrer_id, referred_user_id, conversion_type, commission_amount)
  VALUES (v_referrer_id, p_referred_user_id, 'signup', v_commission)
  RETURNING id INTO v_conversion_id;
  
  UPDATE profiles
  SET rep_points = rep_points + v_commission, total_referral_earnings = total_referral_earnings + v_commission
  WHERE id = v_referrer_id;
  
  INSERT INTO rep_transactions (user_id, amount, transaction_type, reference_id, description)
  VALUES (v_referrer_id, v_commission, 'referral', v_conversion_id, 'Parrainage: Nouvelle inscription');
  
  INSERT INTO referral_commissions (user_id, conversion_id, amount, commission_type)
  VALUES (v_referrer_id, v_conversion_id, v_commission, 'signup');
  
  UPDATE referral_links
  SET total_conversions = total_conversions + 1, total_earnings = total_earnings + v_commission
  WHERE user_id = v_referrer_id;
  
  RETURN jsonb_build_object('success', true, 'commission', v_commission);
END;
$$;

-- Function to get referral stats
CREATE OR REPLACE FUNCTION get_referral_stats(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stats jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_clicks', COALESCE(rl.total_clicks, 0),
    'total_conversions', COALESCE(rl.total_conversions, 0),
    'total_earnings', COALESCE(rl.total_earnings, 0),
    'referral_code', rl.referral_code,
    'active_referrals', (SELECT COUNT(*) FROM referral_conversions WHERE referrer_id = p_user_id),
    'pending_earnings', (SELECT COALESCE(SUM(amount), 0) FROM referral_commissions WHERE user_id = p_user_id AND status = 'pending')
  ) INTO v_stats
  FROM referral_links rl
  WHERE rl.user_id = p_user_id;
  
  RETURN COALESCE(v_stats, '{}'::jsonb);
END;
$$;

-- Function to request payout
CREATE OR REPLACE FUNCTION request_referral_payout(
  p_amount integer,
  p_payment_method text,
  p_payment_details text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_available integer;
  v_min_threshold integer := 1000;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  SELECT total_referral_earnings INTO v_available FROM profiles WHERE id = v_user_id;
  
  IF p_amount < v_min_threshold THEN
    RETURN jsonb_build_object('success', false, 'error', 'Minimum payout is ' || v_min_threshold || ' REP');
  END IF;
  
  IF p_amount > v_available THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
  END IF;
  
  INSERT INTO referral_payouts (user_id, amount, payment_method, payment_details)
  VALUES (v_user_id, p_amount, p_payment_method, p_payment_details);
  
  RETURN jsonb_build_object('success', true, 'message', 'Payout request submitted');
END;
$$;
