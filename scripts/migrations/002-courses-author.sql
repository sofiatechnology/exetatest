-- Add courses.author for language/passage metadata (aligned with Course model).
ALTER TABLE "courses"
  ADD COLUMN IF NOT EXISTS "author" VARCHAR(255);
