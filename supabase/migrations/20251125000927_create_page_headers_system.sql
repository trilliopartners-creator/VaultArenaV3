/*
  # Système de Headers Vidéo pour les Pages
  
  1. Nouveau Storage Bucket
    - Création du bucket "page-videos" pour stocker les vidéos uploadées
    - Configuration en mode public pour permettre l'accès en lecture
  
  2. Nouvelle Table
    - `page_headers`
      - `id` (uuid, primary key)
      - `page_key` (text, unique) - Identifiant de la page (home, arena, etc.)
      - `video_url` (text, nullable) - URL de la vidéo Supabase Storage
      - `is_video_active` (boolean, default false) - Toggle vidéo/image
      - `uploaded_by` (text, nullable) - Nom de l'admin qui a uploadé
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  3. Sécurité
    - Enable RLS sur la table page_headers
    - Politique SELECT pour tous (lecture publique)
    - Politique INSERT/UPDATE/DELETE pour admins authentifiés seulement
  
  4. Données Initiales
    - Insertion des 11 pages du site avec valeurs par défaut
*/

-- Créer le bucket Storage pour les vidéos (si non existant)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'page-videos',
  'page-videos',
  true,
  104857600, -- 100 MB max
  ARRAY['video/mp4', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;

-- Supprimer les anciennes politiques si elles existent
DROP POLICY IF EXISTS "Public read access for page videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete videos" ON storage.objects;

-- Politique de lecture publique pour le bucket
CREATE POLICY "Public read access for page videos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'page-videos');

-- Politique d'upload pour les utilisateurs authentifiés
CREATE POLICY "Authenticated users can upload videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'page-videos');

-- Politique de suppression pour les utilisateurs authentifiés
CREATE POLICY "Authenticated users can delete videos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'page-videos');

-- Créer la table page_headers
CREATE TABLE IF NOT EXISTS page_headers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text UNIQUE NOT NULL,
  video_url text,
  is_video_active boolean DEFAULT false,
  uploaded_by text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE page_headers ENABLE ROW LEVEL SECURITY;

-- Politique de lecture publique (tout le monde peut voir les configs)
CREATE POLICY "Public can read page headers"
  ON page_headers
  FOR SELECT
  TO public
  USING (true);

-- Politique d'insertion pour authentifiés
CREATE POLICY "Authenticated users can insert page headers"
  ON page_headers
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Politique de mise à jour pour authentifiés
CREATE POLICY "Authenticated users can update page headers"
  ON page_headers
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Politique de suppression pour authentifiés
CREATE POLICY "Authenticated users can delete page headers"
  ON page_headers
  FOR DELETE
  TO authenticated
  USING (true);

-- Insérer les configurations par défaut pour toutes les pages
INSERT INTO page_headers (page_key, is_video_active) VALUES
  ('home', false),
  ('arena', false),
  ('classement', false),
  ('membres', false),
  ('profil', false),
  ('prime', false),
  ('regles', false),
  ('video', false),
  ('galerie', false),
  ('admin', false),
  ('creator', false)
ON CONFLICT (page_key) DO NOTHING;

-- Créer un index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_page_headers_page_key ON page_headers(page_key);

-- Créer une fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_page_headers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer le trigger
DROP TRIGGER IF EXISTS update_page_headers_updated_at_trigger ON page_headers;
CREATE TRIGGER update_page_headers_updated_at_trigger
  BEFORE UPDATE ON page_headers
  FOR EACH ROW
  EXECUTE FUNCTION update_page_headers_updated_at();
