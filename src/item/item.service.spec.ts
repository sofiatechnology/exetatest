import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Item, ItemTypeEnum } from '../models/item.model';
import { Course } from '../models/course.model';
import { Question } from '../models/question.model';
import { Response } from '../models/response.model';
import { SectionsService } from '../sections/sections.service';
import { ItemService } from './item.service';

describe('ItemService complete test', () => {
  let service: ItemService;

  const itemModel = {
    findOne: jest.fn(),
  };
  const sectionsService = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItemService,
        { provide: getModelToken(Item), useValue: itemModel },
        { provide: getModelToken(Course), useValue: {} },
        { provide: SectionsService, useValue: sectionsService },
      ],
    }).compile();

    service = module.get<ItemService>(ItemService);
    jest.clearAllMocks();
    sectionsService.findById.mockReturnValue({ id: 1 });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns an ordered test with all categories and hides correct answers', async () => {
    const types = [
      ItemTypeEnum.CULTURE_GENERALE,
      ItemTypeEnum.SCIENCES,
      ItemTypeEnum.COURS_OPTIONS,
      ItemTypeEnum.LANGUES,
    ];
    const responseCreatedAt = new Date('2024-06-07T11:00:00.000Z');

    for (const [index] of types.entries()) {
      itemModel.findOne.mockResolvedValueOnce({
        id: `item-${index}`,
        year: 2024,
        courses: [
          {
            id: `course-${index}`,
            name: `course ${index}`,
            passage: null,
            questions: [
              {
                id: `question-${index}`,
                question: `Question ${index}`,
                createdAt: new Date('2024-06-07T12:00:00.000Z'),
                responses: [
                  {
                    id: `response-a-${index}`,
                    option_text: 'A',
                    is_correct: true,
                    createdAt: responseCreatedAt,
                  },
                  {
                    id: `response-b-${index}`,
                    option_text: 'B',
                    is_correct: false,
                    createdAt: new Date('2024-06-07T11:01:00.000Z'),
                  },
                ],
              },
            ],
          },
        ],
      });
    }

    jest.spyOn(Math, 'random').mockReturnValue(0);

    const result = await service.getCompleteTest({
      section_id: 1,
      year: 2024,
    });

    expect(result.section_id).toBe(1);
    expect(result.categories.map(({ type }) => type)).toEqual(types);
    expect(
      result.categories.map(({ question_count }) => question_count),
    ).toEqual([1, 1, 1, 1]);
    expect(result.total_questions).toBe(4);
    expect(result.categories[0].courses[0].questions[0].options).toEqual([
      'B',
      'A',
    ]);
    expect(result.categories[0].courses[0].questions[0]).not.toHaveProperty(
      'answer',
    );
    expect(itemModel.findOne).toHaveBeenCalledTimes(4);
    expect(itemModel.findOne).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: {
          category: ItemTypeEnum.CULTURE_GENERALE,
          year: 2024,
          [Op.or]: [{ section_id: 1 }, { is_all_sections: true }],
        },
        include: [
          {
            model: Course,
            required: true,
            include: [
              {
                model: Question,
                required: true,
                include: [{ model: Response, required: true }],
              },
            ],
          },
        ],
      }),
    );
    // Language (la) is shared across every section — no section_id filter.
    expect(itemModel.findOne).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        where: {
          category: ItemTypeEnum.LANGUES,
          year: 2024,
        },
      }),
    );
  });

  it('does not return a partial test when a category has no complete item', async () => {
    itemModel.findOne
      .mockResolvedValueOnce({ id: 'culture-item' })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'options-item' })
      .mockResolvedValueOnce({ id: 'language-item' });

    await expect(service.getCompleteTest({ section_id: 1 })).rejects.toThrow(
      NotFoundException,
    );
  });
});
