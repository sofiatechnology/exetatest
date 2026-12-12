# Language seeds (`la`)

Shared EXETAT language papers (Anglais + Français). Each paper becomes one
`items` row with `category = 'la'` and `is_all_sections = true`, so it is
available for every section.

## Layout

```
seeds/language/
  la-2016.ts   # year 2016 papers
  la-2025.ts   # year 2025 papers (Paper 1…N)
  index.ts     # exports all year seeds
  seed.ts      # writes language data into PostgreSQL
  README.md
```

## DB mapping

| Seed | Table |
|------|--------|
| year + type `la` | `items` (`year`, `category`, `is_all_sections=true`, `section_id=1` integer) |
| course / title / passage / author | `courses` |
| question / time_limit | `question` |
| options + answer (0-based) | `responses` |

## Prerequisites

1. `.env` has working `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`
2. Schema is up to date — language courses need `title`, `passage`, and `author`:

```bash
npm run db:migrate
```

If the DB already has tables from an older schema, apply at least:

```bash
# adds courses.author if missing
psql "$DATABASE_URL" -f scripts/migrations/002-courses-author.sql
```

Or run the seed after migrate (see below). Sections must exist (`npm run db:seed:sections`); language rows use section `1` as FK home only.

## Run the seed

From the project root:

```bash
# 1) ensure courses.author exists
npm run db:migrate

# 2) insert language papers from la-2025.ts (and future years)
npm run db:seed:language
```

Or seed only:

```bash
npx ts-node -r tsconfig-paths/register seeds/language/seed.ts
```

This seed script:

1. Deletes existing **language** items for the years present in `index.ts` (and their courses / questions / responses)
2. Inserts all papers from those year files (e.g. `la-2025.ts`)
3. Leaves `cg` / `sc` / `co` untouched

## Add another year

1. Create `seeds/language/la-YYYY.ts` (same shape as `la-2025.ts`)
2. Export it from `seeds/language/index.ts`
3. Run `npm run db:seed:language` again
