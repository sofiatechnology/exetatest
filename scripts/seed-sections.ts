import 'dotenv/config';
import { Sequelize } from 'sequelize-typescript';
import { Course } from '../src/models/course.model';
import { Item } from '../src/models/item.model';
import { Question } from '../src/models/question.model';
import { Response } from '../src/models/response.model';
import { Section } from '../src/models/section.model';
import { User } from '../src/models/user.model';

/** Integer section catalog — aligned with scripts/migrations/001-initial-schema.sql */
const SECTIONS: Array<{ id: number; name: string }> = [
  { id: 1, name: 'LATIN – PHILO' },
  { id: 2, name: 'SCIENTIFIQUE' },
  { id: 3, name: 'COMMERCIALE ET GESTION' },
  { id: 4, name: 'ELECTRICITE' },
  { id: 5, name: 'MECANIQUE' },
  { id: 6, name: 'ELECTRONIQUE' },
  { id: 7, name: 'CONSTRUCTION' },
  { id: 8, name: 'COUPE COUTURE' },
  { id: 9, name: 'HOTELLERIE ET RESTAURATION' },
  { id: 10, name: 'TOURISME' },
  { id: 11, name: "HOTESSE D'ACCUEIL" },
  { id: 12, name: 'AGRICULTURE' },
  { id: 13, name: 'VETERINAIRE' },
  { id: 14, name: 'AGRONOMIE' },
  { id: 15, name: 'PECHE ET NAVIGATION' },
  { id: 16, name: 'PEDAGOGIE' },
  { id: 17, name: 'NUTRITION' },
  { id: 18, name: 'TECHNIQUE SOCIALE' },
];

async function main() {
  const sequelize = new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    models: [User, Section, Item, Course, Question, Response],
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
    logging: false,
  });

  await sequelize.authenticate();

  for (const section of SECTIONS) {
    const existing = await Section.findByPk(section.id);
    if (existing) {
      if (existing.name !== section.name) {
        existing.name = section.name;
        await existing.save();
      }
    } else {
      await Section.create(section);
    }
  }

  const count = await Section.count();
  console.log(`Sections table ready with ${count} rows (integer ids 1–18).`);
  await sequelize.close();
}

main().catch(async (err) => {
  console.error('Seed sections failed:', err);
  process.exitCode = 1;
});
