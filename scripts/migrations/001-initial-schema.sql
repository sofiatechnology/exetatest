-- Complete initial schema for a fresh EXETATEST PostgreSQL database.
-- Aligned with the ERD: USER, OPT, SECTION, ITEM, COURSE, QUESTION,
-- RESPONSE, REVISION, REVISION_QUESTION, GAME_SESSION, GAME_PLAYER, PLAYER_ANSWER.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "enum_users_role" AS ENUM ('admin', 'user');
CREATE TYPE "enum_items_category" AS ENUM ('cg', 'sc', 'co', 'la');
CREATE TYPE "enum_game_sessions_status" AS ENUM ('waiting', 'active', 'ended');

CREATE TABLE "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) NOT NULL UNIQUE,
  "country" VARCHAR(255),
  "province" VARCHAR(255),
  "avatar" VARCHAR(255),
  "role" "enum_users_role" NOT NULL DEFAULT 'user',
  "section_id" INTEGER,
  "current_streak" INTEGER NOT NULL DEFAULT 0,
  "longest_streak" INTEGER NOT NULL DEFAULT 0,
  "longitude" DOUBLE PRECISION,
  "latitude" DOUBLE PRECISION,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "opts" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "opt_number" VARCHAR(255) NOT NULL,
  "is_used" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "expires_at" TIMESTAMPTZ NOT NULL
);

CREATE INDEX "opts_user_id" ON "opts" ("user_id");

CREATE TABLE "sections" (
  "id" SERIAL PRIMARY KEY,
  "name" VARCHAR(255) NOT NULL
);

INSERT INTO "sections" ("id", "name") VALUES
  (1, 'LATIN – PHILO'),
  (2, 'SCIENTIFIQUE'),
  (3, 'COMMERCIALE ET GESTION'),
  (4, 'ELECTRICITE'),
  (5, 'MECANIQUE'),
  (6, 'ELECTRONIQUE'),
  (7, 'CONSTRUCTION'),
  (8, 'COUPE COUTURE'),
  (9, 'HOTELLERIE ET RESTAURATION'),
  (10, 'TOURISME'),
  (11, 'HOTESSE D''ACCUEIL'),
  (12, 'AGRICULTURE'),
  (13, 'VETERINAIRE'),
  (14, 'AGRONOMIE'),
  (15, 'PECHE ET NAVIGATION'),
  (16, 'PEDAGOGIE'),
  (17, 'NUTRITION'),
  (18, 'TECHNIQUE SOCIALE');

SELECT setval(pg_get_serial_sequence('sections', 'id'), (SELECT MAX(id) FROM sections));

ALTER TABLE "users"
  ADD CONSTRAINT "users_section_id_fkey"
  FOREIGN KEY ("section_id") REFERENCES "sections" ("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "items" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "year" INTEGER NOT NULL,
  "category" "enum_items_category" NOT NULL,
  "section_id" INTEGER NOT NULL REFERENCES "sections" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "is_all_sections" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "items_section_id" ON "items" ("section_id");
CREATE INDEX "items_category" ON "items" ("category");

CREATE TABLE "courses" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "item_id" UUID NOT NULL REFERENCES "items" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" VARCHAR(255) NOT NULL,
  "title" VARCHAR(255),
  "passage" TEXT,
  "author" VARCHAR(255),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "courses_item_id" ON "courses" ("item_id");

CREATE TABLE "question" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "course_id" UUID REFERENCES "courses" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "question" TEXT NOT NULL,
  "time_limit" INTEGER,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "question_course_id" ON "question" ("course_id");

CREATE TABLE "responses" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "question_id" UUID NOT NULL REFERENCES "question" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "question" TEXT,
  "option_text" TEXT NOT NULL,
  "is_correct" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "responses_question_id" ON "responses" ("question_id");

CREATE TABLE "revisions" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "title" VARCHAR(255) NOT NULL,
  "auto_scroll" BOOLEAN NOT NULL DEFAULT false,
  "public" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "revisions_user_id" ON "revisions" ("user_id");

CREATE TABLE "revision_questions" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "revision_id" UUID NOT NULL REFERENCES "revisions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "question_id" UUID NOT NULL REFERENCES "question" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "question_order" INTEGER NOT NULL,
  "time_limit" INTEGER,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "revision_questions_revision_id" ON "revision_questions" ("revision_id");
CREATE INDEX "revision_questions_question_id" ON "revision_questions" ("question_id");

CREATE TABLE "game_sessions" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "revision_id" UUID NOT NULL REFERENCES "revisions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "host_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "pin_code" VARCHAR(6) NOT NULL UNIQUE,
  "status" "enum_game_sessions_status" NOT NULL DEFAULT 'waiting',
  "current_question_index" INTEGER NOT NULL DEFAULT 0,
  "started_at" TIMESTAMPTZ,
  "ended_at" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "game_sessions_revision_id" ON "game_sessions" ("revision_id");
CREATE INDEX "game_sessions_host_id" ON "game_sessions" ("host_id");

CREATE TABLE "game_players" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "game_session_id" UUID NOT NULL REFERENCES "game_sessions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "user_id" UUID REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "nickname" VARCHAR(100) NOT NULL,
  "score" INTEGER NOT NULL DEFAULT 0,
  "joined_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "game_players_game_session_id" ON "game_players" ("game_session_id");
CREATE INDEX "game_players_user_id" ON "game_players" ("user_id");

CREATE TABLE "player_answers" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "game_player_id" UUID NOT NULL REFERENCES "game_players" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "question_id" UUID NOT NULL REFERENCES "question" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "response_id" UUID NOT NULL REFERENCES "responses" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "is_correct" BOOLEAN NOT NULL,
  "time_taken_ms" INTEGER NOT NULL,
  "answered_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "player_answers_game_player_id" ON "player_answers" ("game_player_id");
CREATE INDEX "player_answers_question_id" ON "player_answers" ("question_id");
CREATE INDEX "player_answers_response_id" ON "player_answers" ("response_id");
CREATE UNIQUE INDEX "player_answers_game_player_question_unique"
  ON "player_answers" ("game_player_id", "question_id");
