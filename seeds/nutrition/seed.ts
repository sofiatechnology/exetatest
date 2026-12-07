import { runSectionSeed } from '../_seed-template';
import { years } from './exetat';

const SECTION_ID = 17;

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

async function main() {
  await runSectionSeed(SECTION_ID, years);
}