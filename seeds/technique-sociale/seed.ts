/**
 * Seed Technique Sociale (section 18) quiz items into PostgreSQL.
 *
 * Wipes and re-inserts all items for section_id = 18 only.
 * Does not touch other sections or shared language (la) items.
 */
import { runSectionSeed } from '../_seed-template';
import { years } from './index';

/** TECHNIQUE SOCIALE — see scripts/seed-sections.ts */
const SECTION_ID = 18;

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

async function main() {
  await runSectionSeed(SECTION_ID, years);
}
