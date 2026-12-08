-- Executado depois das migrações do serviço Storage.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('site-images', 'site-images', true, 10485760,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- A consulta ao cadastro atual também revoga a edição durante a vida de um JWT já emitido.
CREATE SCHEMA IF NOT EXISTS quallity_private;
REVOKE ALL ON SCHEMA quallity_private FROM PUBLIC;
GRANT USAGE ON SCHEMA quallity_private TO authenticated;
CREATE OR REPLACE FUNCTION quallity_private.pode_editar() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = (SELECT auth.uid())
      AND raw_app_meta_data->'site_editor' = 'true'::jsonb
      AND deleted_at IS NULL
      AND (banned_until IS NULL OR banned_until <= now())
  );
$$;
REVOKE ALL ON FUNCTION quallity_private.pode_editar() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION quallity_private.pode_editar() TO authenticated;

-- A URL pública de um objeto funciona independentemente da política de listagem.
-- O operador recebe o atributo de edição exclusivamente pela API Admin do Auth.
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS quallity_image_editors ON storage.objects;
CREATE POLICY quallity_image_editors ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'site-images' AND (SELECT quallity_private.pode_editar()))
WITH CHECK (bucket_id = 'site-images' AND (SELECT quallity_private.pode_editar()));
