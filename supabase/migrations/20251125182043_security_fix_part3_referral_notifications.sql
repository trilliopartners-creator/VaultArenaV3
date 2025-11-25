/*
  # Security Fix Part 3: Referral & Notifications RLS
  
  Optimize remaining RLS policies
*/

-- referral_commissions
DROP POLICY IF EXISTS "Users view own commissions" ON referral_commissions;
CREATE POLICY "Users view own commissions" ON referral_commissions 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins view all commissions" ON referral_commissions;
CREATE POLICY "Admins view all commissions" ON referral_commissions 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- referral_links
DROP POLICY IF EXISTS "Users view own referral link" ON referral_links;
CREATE POLICY "Users view own referral link" ON referral_links 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins view all links" ON referral_links;
CREATE POLICY "Admins view all links" ON referral_links 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- referral_clicks
DROP POLICY IF EXISTS "Users view own clicks" ON referral_clicks;
CREATE POLICY "Users view own clicks" ON referral_clicks 
  FOR SELECT TO authenticated 
  USING (
    referral_link_id IN (
      SELECT id FROM referral_links WHERE user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins view all clicks" ON referral_clicks;
CREATE POLICY "Admins view all clicks" ON referral_clicks 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- referral_conversions
DROP POLICY IF EXISTS "Users view own conversions" ON referral_conversions;
CREATE POLICY "Users view own conversions" ON referral_conversions 
  FOR SELECT TO authenticated 
  USING (referred_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins view all conversions" ON referral_conversions;
CREATE POLICY "Admins view all conversions" ON referral_conversions 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- referral_payouts
DROP POLICY IF EXISTS "Users view own payouts" ON referral_payouts;
CREATE POLICY "Users view own payouts" ON referral_payouts 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users create payout requests" ON referral_payouts;
CREATE POLICY "Users create payout requests" ON referral_payouts 
  FOR INSERT TO authenticated 
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins view all payouts" ON referral_payouts;
CREATE POLICY "Admins view all payouts" ON referral_payouts 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

DROP POLICY IF EXISTS "Admins update payouts" ON referral_payouts;
CREATE POLICY "Admins update payouts" ON referral_payouts 
  FOR UPDATE TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- profile_banners
DROP POLICY IF EXISTS "Admins can manage banners" ON profile_banners;
CREATE POLICY "Admins can manage banners" ON profile_banners 
  FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- user_banner_inventory
DROP POLICY IF EXISTS "Users can view own inventory" ON user_banner_inventory;
CREATE POLICY "Users can view own inventory" ON user_banner_inventory 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "System can add to inventory" ON user_banner_inventory;
CREATE POLICY "System can add to inventory" ON user_banner_inventory 
  FOR INSERT TO authenticated 
  WITH CHECK (
    user_id = (select auth.uid()) 
    OR EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

DROP POLICY IF EXISTS "Admins can manage inventories" ON user_banner_inventory;
CREATE POLICY "Admins can manage inventories" ON user_banner_inventory 
  FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- creator_prediction_votes
DROP POLICY IF EXISTS "PRIME members can vote" ON creator_prediction_votes;
CREATE POLICY "PRIME members can vote" ON creator_prediction_votes 
  FOR INSERT TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND (vp_points > 0 OR role IN ('admin', 'founder'))
    )
    AND NOT EXISTS (
      SELECT 1 FROM creator_predictions 
      WHERE id = prediction_id 
      AND creator_user_id = (select auth.uid())
    )
  );

-- notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications" ON notifications 
  FOR SELECT TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications" ON notifications 
  FOR UPDATE TO authenticated 
  USING ((select auth.uid()) = user_id) 
  WITH CHECK ((select auth.uid()) = user_id);