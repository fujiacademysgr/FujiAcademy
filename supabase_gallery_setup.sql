-- ============================================================
-- FUJI ACADEMY — GALLERY SETUP SCRIPT
-- Jalankan di: Supabase Dashboard > SQL Editor > New Query
-- ============================================================

-- 1. Buat tabel gallery (skip jika sudah ada)
CREATE TABLE IF NOT EXISTS gallery (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url   TEXT        NOT NULL,
  caption     TEXT,
  category    TEXT        NOT NULL DEFAULT 'Lainnya',
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. Aktifkan Row Level Security
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Siapa saja bisa READ (public)
CREATE POLICY "gallery_public_select"
  ON gallery FOR SELECT
  TO anon
  USING (true);

-- 4. Policy: Hanya user yang login (admin) bisa INSERT / UPDATE / DELETE
CREATE POLICY "gallery_auth_all"
  ON gallery FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- STORAGE SETUP (lakukan manual di Dashboard):
--
-- 1. Buka Supabase > Storage > Create bucket
-- 2. Nama bucket: gallery
-- 3. Centang: Public bucket
-- 4. Buka bucket > Policies > Add Policy
--    - Operation: INSERT
--    - Target: authenticated
--    - Expression: true
-- ============================================================

-- Verifikasi tabel berhasil dibuat:
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'gallery'
ORDER BY ordinal_position;
