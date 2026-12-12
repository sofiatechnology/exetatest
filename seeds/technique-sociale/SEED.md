# Technique Sociale seeds

Section **TECHNIQUE SOCIALE** (`section_id = 18`).

Quiz papers live as year files (`sociale-YYYY.ts`) and are written to PostgreSQL as:

```
items (category=cg|sc|co|la, year, section_id=18)
  └─ courses (name, title, passage, author)
       └─ question (question, time_limit)
            └─ responses (option_text, is_correct)
```

## Course list

See [`cours-list.md`](./cours-list.md) for the full option course catalogue.

## Layout

```
seeds/technique-sociale/
  sociale-2014.ts   # year 2014 (cg paper)
  index.ts          # exports all year seeds
  seed.ts           # writes section 18 data into PostgreSQL
  cours-list.md
  SEED.md
```

## Prerequisites

1. `.env` has working `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`
2. Sections exist (`npm run db:seed:sections`) so `TECHNIQUE SOCIALE` id `18` is present

## Run the seed

From the project root:

```bash
npm run db:seed:technique-sociale
```

If Node times out connecting to Neon (IPv6), prefer IPv4:

```bash
NODE_OPTIONS='--dns-result-order=ipv4first --no-network-family-autoselection' npm run db:seed:technique-sociale
```

This script:

1. Deletes existing items for **section 18** (and their courses / questions / responses)
2. Inserts all papers from `index.ts` (currently `sociale-2014.ts`)
3. Leaves other sections untouched

## Add another year

1. Create `seeds/technique-sociale/sociale-YYYY.ts` (same shape as `sociale-2014.ts`)
2. Export it from `index.ts`
3. Run `npm run db:seed:technique-sociale` again

## 2014 paper map

| Course | Questions |
|--------|-----------|
| Protection de l'enfance | Q1 (droit à la vie / CDE 1989) |
| ECM | Q2 (élections), Q4 (panafricanisme) |
| Doctrine sociale | Q3 (libéralisme), Q5 (Say) |
| Histoire du travail | Q6 (ère de l'outil), Q7 (Front de travail), Q8 (corvée) |

Category: **`cg`** (culture générale). Each question uses `time_limit: 180` (3 minutes).
