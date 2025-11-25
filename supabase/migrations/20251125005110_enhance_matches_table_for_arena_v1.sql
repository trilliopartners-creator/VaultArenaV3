/*
  # Amélioration de la table matches pour l'Arena V1
  
  1. Nouvelles colonnes
    - `is_pinned` (boolean) - Match HOT affiché en haut
    - `is_boosted` (boolean) - Match VaultUp avec bonus
    - `bonus_multiplier` (decimal) - Multiplicateur de points (1.5, 2.0, etc.)
    - `match_type` (text) - Type de pari: "2-way" ou "3-way"
    - `bonus_description` (text) - Description du bonus (ex: "BONUS Prédiction x1.5 (7 jours)")
  
  2. Index de performance
    - Index sur is_pinned pour tri rapide
    - Index sur status + start_time pour requêtes optimisées
  
  3. Valeurs par défaut
    - is_pinned: false
    - is_boosted: false
    - bonus_multiplier: 1.0
    - match_type: "2-way"
*/

-- Ajouter les nouvelles colonnes à la table matches
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'is_pinned'
  ) THEN
    ALTER TABLE matches ADD COLUMN is_pinned boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'is_boosted'
  ) THEN
    ALTER TABLE matches ADD COLUMN is_boosted boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'bonus_multiplier'
  ) THEN
    ALTER TABLE matches ADD COLUMN bonus_multiplier decimal(3,1) DEFAULT 1.0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'match_type'
  ) THEN
    ALTER TABLE matches ADD COLUMN match_type text DEFAULT '2-way';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'matches' AND column_name = 'bonus_description'
  ) THEN
    ALTER TABLE matches ADD COLUMN bonus_description text;
  END IF;
END $$;

-- Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_matches_is_pinned ON matches(is_pinned) WHERE is_pinned = true;
CREATE INDEX IF NOT EXISTS idx_matches_status_start_time ON matches(status, start_time);

-- Mettre à jour les matchs existants pour avoir le bon match_type
UPDATE matches SET match_type = '2-way' WHERE match_type IS NULL;

-- Ajouter une contrainte pour match_type
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'matches_match_type_check'
  ) THEN
    ALTER TABLE matches ADD CONSTRAINT matches_match_type_check 
    CHECK (match_type IN ('2-way', '3-way'));
  END IF;
END $$;
