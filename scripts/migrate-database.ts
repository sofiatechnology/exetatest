import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Options, Sequelize } from 'sequelize';

if (process.env.NODE_ENV === 'production') {
  config({ path: '.env.production' });
}
config();

function shouldRejectUnauthorized(): boolean {
  const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED;
  if (rejectUnauthorized) {
    return rejectUnauthorized === 'true';
  }

  return process.env.NODE_ENV === 'production';
}

function createSequelize(): Sequelize {
  const dialectOptions: Options['dialectOptions'] = {
    ssl: {
      require: true,
      rejectUnauthorized: shouldRejectUnauthorized(),
    },
  };

  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    return new Sequelize(databaseUrl, {
      dialect: 'postgres',
      dialectOptions,
      logging: console.log,
    });
  }

  return new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    dialectOptions,
    logging: console.log,
  });
}

async function main() {
  const sequelize = createSequelize();

  await sequelize.authenticate();

  // 001 is for fresh DBs only (CREATE TABLE). 002+ are safe ALTER migrations.
  // On an existing DB, skip 001 if sections already exist.
  const [rows] = await sequelize.query(
    `SELECT EXISTS (
       SELECT 1 FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = 'sections'
     ) AS exists`,
  );
  const sectionsExist = Boolean((rows[0] as { exists: boolean } | undefined)?.exists);

  const migrations = sectionsExist
    ? ['002-courses-author.sql', '003-section-id-integer.sql']
    : [
        '001-initial-schema.sql',
        '002-courses-author.sql',
        '003-section-id-integer.sql',
      ];

  for (const migration of migrations) {
    const migrationPath = join(__dirname, 'migrations', migration);
    console.log(`Applying ${migration}...`);
    await sequelize.query(readFileSync(migrationPath, 'utf8'));
  }

  await sequelize.close();
  console.log('Database migrations complete.');
}

main().catch(async (error: unknown) => {
  console.error(
    'Database migration failed:',
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
