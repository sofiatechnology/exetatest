import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { Course } from '../models/course.model';
import { Item } from '../models/item.model';
import { Question } from '../models/question.model';
import { CourseService } from './course.service';

describe('CourseService', () => {
  let service: CourseService;

  const courseModel = {
    findAndCountAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CourseService,
        { provide: getModelToken(Course), useValue: courseModel },
        { provide: getModelToken(Item), useValue: {} },
      ],
    }).compile();

    service = module.get<CourseService>(CourseService);
    jest.clearAllMocks();
  });

  it('returns section courses with questions and excludes courses without questions', async () => {
    const createdAt = new Date('2024-06-07T12:00:00.000Z');
    const updatedAt = new Date('2024-06-08T12:00:00.000Z');
    courseModel.findAndCountAll.mockResolvedValue({
      rows: [
        {
          id: 'course-id',
          name: 'Mathématiques',
          item_id: 'item-id',
          title: null,
          passage: null,
          author: null,
          createdAt,
          updatedAt,
        },
      ],
      count: 1,
    });

    const result = await service.findBySection(1, { page: 1, limit: 100 });

    expect(courseModel.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.arrayContaining([
          expect.objectContaining({
            model: Item,
            required: true,
            where: { section_id: 1 },
          }),
          { model: Question, required: true, attributes: [] },
        ]),
        distinct: true,
        limit: 100,
        offset: 0,
      }),
    );
    expect(result.data[0]).toEqual({
      id: 'course-id',
      name: 'Mathématiques',
      item_id: 'item-id',
      title: null,
      passage: null,
      author: null,
      created_at: createdAt,
      updated_at: updatedAt,
    });
  });
});
