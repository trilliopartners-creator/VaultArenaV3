/*
  # Fix Security Issues - RLS Optimization
  
  1. Problème
    - Les politiques RLS utilisent auth.uid() directement
    - Cela cause une réévaluation pour chaque ligne (performance issue)
  
  2. Solution
    - Remplacer auth.uid() par (select auth.uid())
    - Force une seule évaluation au début de la requête
    - Améliore drastiquement les performances à grande échelle
  
  3. Tables concernées
    - profiles (3 politiques)
    - matches (2 politiques)
    - predictions (3 politiques)
    - friendships (4 politiques)
    - follows (2 politiques)
    - vp_transfers (2 politiques)
    - referral_codes (1 politique)
*/

-- Supprimer et recréer les politiques optimisées

-- TABLE: profiles
DROP POLICY IF EXISTS "Users peuvent modifier leur propre profil" ON profiles;
CREATE POLICY "Users peuvent modifier leur propre profil"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent créer leur profil à l'inscription" ON profiles;
CREATE POLICY "Users peuvent créer leur profil à l'inscription"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

-- TABLE: matches
DROP POLICY IF EXISTS "Seuls admin/founder peuvent créer matchs" ON matches;
CREATE POLICY "Seuls admin/founder peuvent créer matchs"
  ON matches
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (select auth.uid())
      AND role IN ('admin', 'founder')
    )
  );

DROP POLICY IF EXISTS "Seuls admin/founder peuvent modifier matchs" ON matches;
CREATE POLICY "Seuls admin/founder peuvent modifier matchs"
  ON matches
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (select auth.uid())
      AND role IN ('admin', 'founder')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (select auth.uid())
      AND role IN ('admin', 'founder')
    )
  );

-- TABLE: predictions
DROP POLICY IF EXISTS "Users voient leurs propres pronos" ON predictions;
CREATE POLICY "Users voient leurs propres pronos"
  ON predictions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent créer leurs pronos" ON predictions;
CREATE POLICY "Users peuvent créer leurs pronos"
  ON predictions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent modifier leurs pronos pending" ON predictions;
CREATE POLICY "Users peuvent modifier leurs pronos pending"
  ON predictions
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()) AND status = 'pending')
  WITH CHECK (user_id = (select auth.uid()) AND status = 'pending');

-- TABLE: friendships
DROP POLICY IF EXISTS "Users voient leurs propres amitiés" ON friendships;
CREATE POLICY "Users voient leurs propres amitiés"
  ON friendships
  FOR SELECT
  TO authenticated
  USING (user_id_1 = (select auth.uid()) OR user_id_2 = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent créer demandes d'amis" ON friendships;
CREATE POLICY "Users peuvent créer demandes d'amis"
  ON friendships
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id_1 = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent accepter demandes d'amis" ON friendships;
CREATE POLICY "Users peuvent accepter demandes d'amis"
  ON friendships
  FOR UPDATE
  TO authenticated
  USING (user_id_2 = (select auth.uid()))
  WITH CHECK (user_id_2 = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent supprimer leurs amitiés" ON friendships;
CREATE POLICY "Users peuvent supprimer leurs amitiés"
  ON friendships
  FOR DELETE
  TO authenticated
  USING (user_id_1 = (select auth.uid()) OR user_id_2 = (select auth.uid()));

-- TABLE: follows
DROP POLICY IF EXISTS "Users peuvent follow" ON follows;
CREATE POLICY "Users peuvent follow"
  ON follows
  FOR INSERT
  TO authenticated
  WITH CHECK (follower_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent unfollow" ON follows;
CREATE POLICY "Users peuvent unfollow"
  ON follows
  FOR DELETE
  TO authenticated
  USING (follower_id = (select auth.uid()));

-- TABLE: vp_transfers
DROP POLICY IF EXISTS "Users voient leurs transferts VP" ON vp_transfers;
CREATE POLICY "Users voient leurs transferts VP"
  ON vp_transfers
  FOR SELECT
  TO authenticated
  USING (from_user_id = (select auth.uid()) OR to_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users peuvent envoyer VP" ON vp_transfers;
CREATE POLICY "Users peuvent envoyer VP"
  ON vp_transfers
  FOR INSERT
  TO authenticated
  WITH CHECK (from_user_id = (select auth.uid()));

-- TABLE: referral_codes
DROP POLICY IF EXISTS "Users peuvent créer leur code" ON referral_codes;
CREATE POLICY "Users peuvent créer leur code"
  ON referral_codes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
