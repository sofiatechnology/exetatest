/**
 * Seed shared language (la) quiz items into PostgreSQL.
 *
 * Only touches items with category = 'la' for the years present in the seed
 * files. Does not wipe cg / sc / co for any section.
 *
 * Language items are always is_all_sections = true (served to every section).
 * section_id is still required by the FK — we attach them to LATIN – PHILO (1).
 */
import 'dotenv/config';
import { Op } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Item, ItemCategoryEnum } from '../../src/models/item.model';
import { Course } from '../../src/models/course.model';
import { Question } from '../../src/models/question.model';
import { Response } from '../../src/models/response.model';
import { Section } from '../../src/models/section.model';
import { User } from '../../src/models/user.model';
import { years } from './index';

/** Owning section for language items (FK only; is_all_sections makes them global). */
const LANGUAGE_HOME_SECTION_ID = 1;

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

async function main() {
  const sequelize = new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    models: [User, Section, Item, Course, Question, Response],
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });

  await sequelize.authenticate();
  const transaction = await sequelize.transaction();

  const seedYears = [...new Set(years.map((year) => year.year))];

  try {
    const existing = await Item.findAll({
      where: {
        category: ItemCategoryEnum.LANGUES,
        year: { [Op.in]: seedYears },
      },
      transaction,
    });
    const itemIds = existing.map((item) => item.id);

    if (itemIds.length > 0) {
      const courses = await Course.findAll({
        where: { item_id: itemIds },
        transaction,
      });
      const courseIds = courses.map((course) => course.id);

      if (courseIds.length > 0) {
        const questions = await Question.findAll({
          where: { course_id: courseIds },
          transaction,
        });
        const questionIds = questions.map((question) => question.id);

        if (questionIds.length > 0) {
          const removedResponses = await Response.destroy({
            where: { question_id: questionIds },
            transaction,
          });
          console.log(`Removed ${removedResponses} language responses`);
        }

        const removedQuestions = await Question.destroy({
          where: { course_id: courseIds },
          transaction,
        });
        console.log(`Removed ${removedQuestions} language questions`);

        const removedCourses = await Course.destroy({
          where: { item_id: itemIds },
          transaction,
        });
        console.log(`Removed ${removedCourses} language courses`);
      }

      const removedItems = await Item.destroy({
        where: { id: itemIds },
        transaction,
      });
      console.log(
        `Removed ${removedItems} language items for year(s) ${seedYears.join(', ')}`,
      );
    } else {
      console.log(
        `No existing language items for year(s) ${seedYears.join(', ')}`,
      );
    }

    let itemCount = 0;
    let courseCount = 0;
    let questionCount = 0;
    let responseCount = 0;

    for (const year of years) {
      for (const item of year.items) {
        if (item.type !== 'la') {
          console.warn(
            `Skipping non-language item type "${item.type}" in year ${year.year}`,
          );
          continue;
        }

        const created = await Item.create(
          {
            category: ItemCategoryEnum.LANGUES,
            section_id: LANGUAGE_HOME_SECTION_ID,
            year: year.year,
            is_all_sections: true,
          },
          { transaction },
        );
        itemCount += 1;

        for (const course of item.courses) {
          const courseRow = await Course.create(
            {
              name: course.course,
              item_id: created.id,
              title: course.title ?? null,
              passage: course.passage,
              author: course.author ?? null,
            },
            { transaction },
          );
          courseCount += 1;

          for (const question of course.questions) {
            const questionText = question.question;
            const questionRow = await Question.create(
              {
                question: questionText,
                course_id: courseRow.id,
                time_limit: question.time_limit ?? null,
              },
              { transaction },
            );
            questionCount += 1;

            await Response.bulkCreate(
              question.options.map((option_text, index) => ({
                question_id: questionRow.id,
                question: questionText,
                option_text,
                is_correct: index === question.answer,
              })),
              { transaction },
            );
            responseCount += question.options.length;
          }
        }
      }
    }

    await transaction.commit();
    console.log(
      `Inserted ${itemCount} language items, ${courseCount} courses, ${questionCount} questions, ${responseCount} responses (years: ${seedYears.join(', ')})`,
    );
  } catch (error) {
    await transaction.rollback();
    throw error;
  } finally {
    await sequelize.close();
  }
}
