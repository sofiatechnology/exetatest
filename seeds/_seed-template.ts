// Reference body for section quiz seeds (copy into seeds/*/seed.ts).
import 'dotenv/config';
import { Sequelize } from 'sequelize-typescript';
import { Item, ItemCategoryEnum } from '../src/models/item.model';
import { Course } from '../src/models/course.model';
import { Question } from '../src/models/question.model';
import { Response } from '../src/models/response.model';
import { Section } from '../src/models/section.model';
import { User } from '../src/models/user.model';
import type { SeedYear } from './seed-types';

// SECTION_ID numeric constant per folder, e.g. 2 for scientifique ('02').

const ITEM_CATEGORY: Record<'cg' | 'sc' | 'co' | 'la', ItemCategoryEnum> = {
  cg: ItemCategoryEnum.CULTURE_GENERALE,
  sc: ItemCategoryEnum.SCIENCES,
  co: ItemCategoryEnum.COURS_OPTIONS,
  la: ItemCategoryEnum.LANGUES,
};

export async function runSectionSeed(sectionId: number, years: SeedYear[]) {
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

  try {
    const existing = await Item.findAll({
      where: { section_id: sectionId },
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
          console.log(
            `Removed ${removedResponses} responses for section ${sectionId}`,
          );
        }
        const removedQuestions = await Question.destroy({
          where: { course_id: courseIds },
          transaction,
        });
        console.log(
          `Removed ${removedQuestions} questions for section ${sectionId}`,
        );
        const removedCourses = await Course.destroy({
          where: { item_id: itemIds },
          transaction,
        });
        console.log(
          `Removed ${removedCourses} courses for section ${sectionId}`,
        );
      }
      const removedItems = await Item.destroy({
        where: { id: itemIds },
        transaction,
      });
      console.log(`Removed ${removedItems} items for section ${sectionId}`);
    } else {
      console.log(`No existing items for section ${sectionId}`);
    }

    let itemCount = 0;
    let courseCount = 0;
    let questionCount = 0;
    let responseCount = 0;

    for (const year of years) {
      for (const item of year.items) {
        const created = await Item.create(
          {
            category: ITEM_CATEGORY[item.type],
            section_id: sectionId,
            year: year.year,
            is_all_sections: item.type === 'la',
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
      `Inserted ${itemCount} items, ${courseCount} courses, ${questionCount} questions, ${responseCount} responses for section ${sectionId}`,
    );
  } catch (error) {
    await transaction.rollback();
    throw error;
  } finally {
    await sequelize.close();
  }
}