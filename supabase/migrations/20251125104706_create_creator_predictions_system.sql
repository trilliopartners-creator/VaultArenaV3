/*
  # Système de Prédictions Créateurs

  ## Description
  Ce système permet aux membres PRIME de créer des prédictions/analyses personnalisées
  et aux admins de valider les résultats pour gérer automatiquement la page Créateurs.

  ## Tables créées
  
  ### creator_predictions
  Stocke les prédictions créées par les membres PRIME
  - `id` (uuid, PK) - Identifiant unique
  - `creator_user_id` (uuid, FK) - ID de l'utilisateur créateur
  - `sport` (text) - Sport du match
  - `competition` (text) - Nom de la compétition
  - `home_team` (text) - Équipe domicile
  - `away_team` (text) - Équipe extérieur
  - `start_time` (timestamptz) - Date et heure du match
  - `prediction_choice` (text) - Choix du créateur (home/away/draw)
  - `analysis_text` (text) - Analyse détaillée du créateur
  - `tag` (text) - Tag de la prédiction (SAFE/VALUE/FUN)
  - `confidence_level` (integer) - Niveau de confiance (1-5)
  - `status` (text) - Statut (upcoming/live/finished)
  - `result` (text) - Résultat réel (home/away/draw/void/cancelled)
  - `is_correct` (boolean) - Si la prédiction était correcte
  - `validated_at` (timestamptz) - Date de validation par admin
  - `validated_by_user_id` (uuid, FK) - Admin qui a validé
  - `views_count` (integer) - Nombre de vues
  - `likes_count` (integer) - Nombre de likes
  - `created_at` (timestamptz) - Date de création
  - `updated_at` (timestamptz) - Date de modification

  ### creator_prediction_likes
  Stocke les likes sur les prédictions
  - `id` (uuid, PK) - Identifiant unique
  - `prediction_id` (uuid, FK) - ID de la prédiction
  - `user_id` (uuid, FK) - ID de l'utilisateur qui like
  - `created_at` (timestamptz) - Date du like

  ## Sécurité (RLS)
  
  ### creator_predictions
  - SELECT : Tous les utilisateurs authentifiés peuvent voir les prédictions
  - INSERT : Uniquement les utilisateurs avec badge PRIME
  - UPDATE : Créateur peut modifier sa prédiction OU admin peut valider
  - DELETE : Créateur peut supprimer sa prédiction OU admin

  ### creator_prediction_likes
  - SELECT : Tous les utilisateurs authentifiés
  - INSERT : Utilisateurs authentifiés peuvent liker
  - DELETE : Utilisateur peut retirer son propre like

  ## Indexes
  - Index sur creator_user_id pour performance des requêtes
  - Index sur status pour filtrer rapidement
  - Index sur start_time pour tri chronologique
  - Index composite sur prediction_id + user_id pour les likes

  ## Fonctions
  - increment_prediction_views() : Incrémente le compteur de vues
  - check_prediction_result() : Vérifie si la prédiction était correcte
*/

-- Créer la table des prédictions créateurs
CREATE TABLE IF NOT EXISTS creator_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sport text NOT NULL,
  competition text,
  home_team text NOT NULL,
  away_team text NOT NULL,
  start_time timestamptz NOT NULL,
  prediction_choice text NOT NULL CHECK (prediction_choice IN ('home', 'away', 'draw')),
  analysis_text text NOT NULL,
  tag text NOT NULL DEFAULT 'VALUE' CHECK (tag IN ('SAFE', 'VALUE', 'FUN')),
  confidence_level integer DEFAULT 3 CHECK (confidence_level >= 1 AND confidence_level <= 5),
  status text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'finished')),
  result text CHECK (result IN ('home', 'away', 'draw', 'void', 'cancelled')),
  is_correct boolean,
  validated_at timestamptz,
  validated_by_user_id uuid REFERENCES profiles(id),
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Créer la table des likes
CREATE TABLE IF NOT EXISTS creator_prediction_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES creator_predictions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(prediction_id, user_id)
);

-- Activer RLS
ALTER TABLE creator_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_prediction_likes ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour creator_predictions

-- SELECT : Tous les utilisateurs authentifiés peuvent voir
CREATE POLICY "Anyone can view creator predictions"
  ON creator_predictions FOR SELECT
  TO authenticated
  USING (true);

-- INSERT : Uniquement les utilisateurs avec badge PRIME
CREATE POLICY "PRIME members can create predictions"
  ON creator_predictions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_badges ub
      JOIN badge_definitions bd ON bd.id = ub.badge_id
      WHERE ub.user_id = auth.uid()
      AND (bd.badge_key = 'prime' OR bd.can_create_creator_matches = true)
    )
  );

-- UPDATE : Créateur ou admin peut modifier
CREATE POLICY "Creator or admin can update predictions"
  ON creator_predictions FOR UPDATE
  TO authenticated
  USING (
    creator_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_badges ub
      JOIN badge_definitions bd ON bd.id = ub.badge_id
      WHERE ub.user_id = auth.uid()
      AND (bd.can_access_admin = true OR bd.badge_key IN ('founder', 'admin'))
    )
  )
  WITH CHECK (
    creator_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_badges ub
      JOIN badge_definitions bd ON bd.id = ub.badge_id
      WHERE ub.user_id = auth.uid()
      AND (bd.can_access_admin = true OR bd.badge_key IN ('founder', 'admin'))
    )
  );

-- DELETE : Créateur ou admin peut supprimer
CREATE POLICY "Creator or admin can delete predictions"
  ON creator_predictions FOR DELETE
  TO authenticated
  USING (
    creator_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_badges ub
      JOIN badge_definitions bd ON bd.id = ub.badge_id
      WHERE ub.user_id = auth.uid()
      AND (bd.can_access_admin = true OR bd.badge_key IN ('founder', 'admin'))
    )
  );

-- Politiques RLS pour creator_prediction_likes

CREATE POLICY "Anyone can view likes"
  ON creator_prediction_likes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can like predictions"
  ON creator_prediction_likes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike their own likes"
  ON creator_prediction_likes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Créer les indexes pour les performances
CREATE INDEX IF NOT EXISTS idx_creator_predictions_creator ON creator_predictions(creator_user_id);
CREATE INDEX IF NOT EXISTS idx_creator_predictions_status ON creator_predictions(status);
CREATE INDEX IF NOT EXISTS idx_creator_predictions_start_time ON creator_predictions(start_time DESC);
CREATE INDEX IF NOT EXISTS idx_creator_prediction_likes_prediction_user ON creator_prediction_likes(prediction_id, user_id);

-- Fonction pour incrémenter les vues
CREATE OR REPLACE FUNCTION increment_prediction_views(prediction_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE creator_predictions
  SET views_count = views_count + 1
  WHERE id = prediction_id;
END;
$$;

-- Fonction pour vérifier le résultat de la prédiction
CREATE OR REPLACE FUNCTION check_prediction_result()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.result IS NOT NULL AND NEW.result != 'void' AND NEW.result != 'cancelled' THEN
    NEW.is_correct := (NEW.prediction_choice = NEW.result);
  ELSE
    NEW.is_correct := NULL;
  END IF;
  
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Trigger pour vérifier automatiquement le résultat
DROP TRIGGER IF EXISTS check_prediction_result_trigger ON creator_predictions;
CREATE TRIGGER check_prediction_result_trigger
  BEFORE UPDATE OF result ON creator_predictions
  FOR EACH ROW
  EXECUTE FUNCTION check_prediction_result();

-- Fonction pour mettre à jour le compteur de likes
CREATE OR REPLACE FUNCTION update_prediction_likes_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE creator_predictions
    SET likes_count = likes_count + 1
    WHERE id = NEW.prediction_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE creator_predictions
    SET likes_count = likes_count - 1
    WHERE id = OLD.prediction_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Trigger pour mettre à jour le compteur de likes
DROP TRIGGER IF EXISTS update_likes_count_trigger ON creator_prediction_likes;
CREATE TRIGGER update_likes_count_trigger
  AFTER INSERT OR DELETE ON creator_prediction_likes
  FOR EACH ROW
  EXECUTE FUNCTION update_prediction_likes_count();
