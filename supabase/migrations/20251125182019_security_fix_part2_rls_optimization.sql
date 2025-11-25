/*
  # Security Fix Part 2: RLS Optimization
  
  Optimize RLS policies by using (select auth.uid())
*/

-- creator_prediction_likes
DROP POLICY IF EXISTS "Users can like predictions" ON creator_prediction_likes;
CREATE POLICY "Users can like predictions" ON creator_prediction_likes 
  FOR INSERT TO authenticated 
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can unlike their own likes" ON creator_prediction_likes;
CREATE POLICY "Users can unlike their own likes" ON creator_prediction_likes 
  FOR DELETE TO authenticated 
  USING ((select auth.uid()) = user_id);

-- creator_predictions
DROP POLICY IF EXISTS "PRIME members can create predictions" ON creator_predictions;
CREATE POLICY "PRIME members can create predictions" ON creator_predictions 
  FOR INSERT TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND (vp_points > 0 OR role IN ('admin', 'founder'))
    )
  );

DROP POLICY IF EXISTS "Creator or admin can update predictions" ON creator_predictions;
CREATE POLICY "Creator or admin can update predictions" ON creator_predictions 
  FOR UPDATE TO authenticated 
  USING (
    creator_user_id = (select auth.uid()) 
    OR EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

DROP POLICY IF EXISTS "Creator or admin can delete predictions" ON creator_predictions;
CREATE POLICY "Creator or admin can delete predictions" ON creator_predictions 
  FOR DELETE TO authenticated 
  USING (
    creator_user_id = (select auth.uid()) 
    OR EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- cosmetic_items
DROP POLICY IF EXISTS "Admins can manage cosmetic items" ON cosmetic_items;
CREATE POLICY "Admins can manage cosmetic items" ON cosmetic_items 
  FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- user_inventory
DROP POLICY IF EXISTS "Users can view own inventory" ON user_inventory;
CREATE POLICY "Users can view own inventory" ON user_inventory 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own inventory equip status" ON user_inventory;
CREATE POLICY "Users can update own inventory equip status" ON user_inventory 
  FOR UPDATE TO authenticated 
  USING (user_id = (select auth.uid())) 
  WITH CHECK (user_id = (select auth.uid()));

-- missions
DROP POLICY IF EXISTS "Admins can manage missions" ON missions;
CREATE POLICY "Admins can manage missions" ON missions 
  FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- user_missions
DROP POLICY IF EXISTS "Users can view own missions progress" ON user_missions;
CREATE POLICY "Users can view own missions progress" ON user_missions 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own missions progress" ON user_missions;
CREATE POLICY "Users can update own missions progress" ON user_missions 
  FOR UPDATE TO authenticated 
  USING (user_id = (select auth.uid())) 
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own missions progress" ON user_missions;
CREATE POLICY "Users can insert own missions progress" ON user_missions 
  FOR INSERT TO authenticated 
  WITH CHECK (user_id = (select auth.uid()));

-- rep_transactions
DROP POLICY IF EXISTS "Users can view own transactions" ON rep_transactions;
CREATE POLICY "Users can view own transactions" ON rep_transactions 
  FOR SELECT TO authenticated 
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins can view all transactions" ON rep_transactions;
CREATE POLICY "Admins can view all transactions" ON rep_transactions 
  FOR SELECT TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'founder')
    )
  );

-- creator_prediction_followers
DROP POLICY IF EXISTS "Users can follow predictions" ON creator_prediction_followers;
CREATE POLICY "Users can follow predictions" ON creator_prediction_followers 
  FOR INSERT TO authenticated 
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can unfollow predictions" ON creator_prediction_followers;
CREATE POLICY "Users can unfollow predictions" ON creator_prediction_followers 
  FOR DELETE TO authenticated 
  USING (user_id = (select auth.uid()));

-- creator_prediction_comments
DROP POLICY IF EXISTS "Authenticated users can comment" ON creator_prediction_comments;
CREATE POLICY "Authenticated users can comment" ON creator_prediction_comments 
  FOR INSERT TO authenticated 
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can delete own comments" ON creator_prediction_comments;
CREATE POLICY "Users can delete own comments" ON creator_prediction_comments 
  FOR DELETE TO authenticated 
  USING (user_id = (select auth.uid()));