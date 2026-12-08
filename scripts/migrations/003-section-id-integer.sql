-- Convert legacy padded varchar section IDs ('01'..'18') to integers (1..18)
-- to match models, 001-initial-schema.sql, and Nest query bindings.
-- Idempotent: no-op when sections.id is already integer.

DO $$
DECLARE
  sections_id_type text;
BEGIN
  SELECT data_type INTO sections_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'sections'
    AND column_name = 'id';

  IF sections_id_type IS NULL THEN
    RAISE NOTICE 'sections table missing — skip 003';
    RETURN;
  END IF;

  IF sections_id_type IN ('integer', 'bigint', 'smallint') THEN
    RAISE NOTICE 'sections.id already integer — skip 003';
    RETURN;
  END IF;

  -- Drop FKs that reference sections.id or use section_id
  ALTER TABLE IF EXISTS "courses" DROP CONSTRAINT IF EXISTS "courses_section_id_fkey";
  ALTER TABLE IF EXISTS "users" DROP CONSTRAINT IF EXISTS "users_section_id_fkey";
  ALTER TABLE IF EXISTS "items" DROP CONSTRAINT IF EXISTS "items_section_id_fkey";

  -- sections.id: varchar → integer
  ALTER TABLE "sections" ADD COLUMN IF NOT EXISTS "id_int" INTEGER;

  UPDATE "sections"
  SET "id_int" = CAST("id" AS INTEGER)
  WHERE "id_int" IS NULL;

  ALTER TABLE "sections" DROP CONSTRAINT IF EXISTS "sections_pkey";
  ALTER TABLE "sections" DROP COLUMN IF EXISTS "id";
  ALTER TABLE "sections" RENAME COLUMN "id_int" TO "id";
  ALTER TABLE "sections" ALTER COLUMN "id" SET NOT NULL;
  ALTER TABLE "sections" ADD PRIMARY KEY ("id");

  CREATE SEQUENCE IF NOT EXISTS "sections_id_seq";
  PERFORM setval(
    'sections_id_seq',
    GREATEST((SELECT COALESCE(MAX("id"), 1) FROM "sections"), 1)
  );
  ALTER TABLE "sections" ALTER COLUMN "id" SET DEFAULT nextval('sections_id_seq');
  ALTER SEQUENCE "sections_id_seq" OWNED BY "sections"."id";

  -- items.section_id
  ALTER TABLE "items"
    ALTER COLUMN "section_id" TYPE INTEGER
    USING CAST("section_id" AS INTEGER);

  -- users.section_id (nullable)
  ALTER TABLE "users"
    ALTER COLUMN "section_id" TYPE INTEGER
    USING CASE
      WHEN "section_id" IS NULL OR btrim("section_id"::text) = '' THEN NULL
      ELSE CAST("section_id" AS INTEGER)
    END;

  -- courses.section_id (legacy nullable column; keep as integer if present)
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'courses'
      AND column_name = 'section_id'
  ) THEN
    ALTER TABLE "courses"
      ALTER COLUMN "section_id" TYPE INTEGER
      USING CASE
        WHEN "section_id" IS NULL OR btrim("section_id"::text) = '' THEN NULL
        ELSE CAST("section_id" AS INTEGER)
      END;
  END IF;

  -- Restore FKs
  ALTER TABLE "items"
    ADD CONSTRAINT "items_section_id_fkey"
    FOREIGN KEY ("section_id") REFERENCES "sections" ("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

  ALTER TABLE "users"
    ADD CONSTRAINT "users_section_id_fkey"
    FOREIGN KEY ("section_id") REFERENCES "sections" ("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'courses'
      AND column_name = 'section_id'
  ) THEN
    ALTER TABLE "courses"
      ADD CONSTRAINT "courses_section_id_fkey"
      FOREIGN KEY ("section_id") REFERENCES "sections" ("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
