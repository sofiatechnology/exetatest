import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FindOptions, WhereOptions } from 'sequelize';
import { Course } from '../models/course.model';
import { Item } from '../models/item.model';
import { Question } from '../models/question.model';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseQueryDto } from './dto/course-query.dto';
import { CourseResponseDto } from './dto/course-response.dto';

export interface CourseListResponse {
  data: CourseResponseDto[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course)
    private readonly courseModel: typeof Course,
    @InjectModel(Item)
    private readonly itemModel: typeof Item,
  ) {}

  private toResponse(course: Course): CourseResponseDto {
    return {
      id: course.id,
      name: course.name,
      item_id: course.item_id,
      title: course.title,
      passage: course.passage,
      author: course.author,
      created_at: course.createdAt,
      updated_at: course.updatedAt,
    };
  }

  private async ensureItemExists(itemId: string): Promise<void> {
    const item = await this.itemModel.findByPk(itemId);
    if (!item) {
      throw new BadRequestException('Item introuvable');
    }
  }

  private async getCourseOrFail(id: string): Promise<Course> {
    const course = await this.courseModel.findByPk(id);
    if (!course) {
      throw new NotFoundException('Cours introuvable');
    }
    return course;
  }

  async create(dto: CreateCourseDto): Promise<CourseResponseDto> {
    const name = dto.name.trim();
    if (!name) {
      throw new BadRequestException('name est requis');
    }
    await this.ensureItemExists(dto.item_id);
    const course = await this.courseModel.create({
      name,
      item_id: dto.item_id,
      title: dto.title?.trim() ?? null,
      passage: dto.passage ?? null,
      author: dto.author?.trim() ?? null,
    });
    return this.toResponse(course);
  }

  async findAll(query: CourseQueryDto): Promise<CourseListResponse> {
    return this.list(query, false);
  }

  async findBySection(
    sectionId: number,
    query: CourseQueryDto,
  ): Promise<CourseListResponse> {
    return this.list({ ...query, section_id: sectionId }, true);
  }

  private async list(
    query: CourseQueryDto,
    requireQuestions: boolean,
  ): Promise<CourseListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;
    const where: WhereOptions<Course> = {};
    if (query.item_id !== undefined) {
      where.item_id = query.item_id;
    }

    const itemWhere: WhereOptions<Item> = {};
    if (query.section_id !== undefined) {
      itemWhere.section_id = query.section_id;
    }

    const options: FindOptions<Course> = {
      where,
      order: [
        ['name', 'ASC'],
        ['createdAt', 'DESC'],
      ],
      limit,
      offset,
      include: [
        {
          model: Item,
          required: Object.keys(itemWhere).length > 0,
          where: Object.keys(itemWhere).length > 0 ? itemWhere : undefined,
          attributes: [],
        },
        ...(requireQuestions
          ? [{ model: Question, required: true, attributes: [] }]
          : []),
      ],
      ...(requireQuestions && { distinct: true }),
    };

    const { rows, count } = await this.courseModel.findAndCountAll(options);
    return {
      data: rows.map((row) => this.toResponse(row)),
      total: count,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<CourseResponseDto> {
    return this.toResponse(await this.getCourseOrFail(id));
  }

  async update(id: string, dto: UpdateCourseDto): Promise<CourseResponseDto> {
    const course = await this.getCourseOrFail(id);
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) {
        throw new BadRequestException('name est requis');
      }
      course.name = name;
    }
    if (dto.item_id !== undefined) {
      await this.ensureItemExists(dto.item_id);
      course.item_id = dto.item_id;
    }
    if (dto.title !== undefined) {
      course.title = dto.title.trim() || null;
    }
    if (dto.passage !== undefined) {
      course.passage = dto.passage;
    }
    if (dto.author !== undefined) {
      course.author = dto.author.trim() || null;
    }
    await course.save();
    return this.toResponse(course);
  }

  async remove(id: string): Promise<void> {
    const course = await this.getCourseOrFail(id);
    await course.destroy();
  }
}
