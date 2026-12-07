import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Sequelize, Transaction, WhereOptions } from 'sequelize';
import { Course } from '../models/course.model';
import { Question } from '../models/question.model';
import { Response } from '../models/response.model';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionQueryDto } from './dto/question-query.dto';
import { QuestionResponseDto } from './dto/question-response.dto';

@Injectable()
export class QuestionService {
  constructor(
    @InjectModel(Question)
    private readonly questionModel: typeof Question,
    @InjectModel(Response)
    private readonly responseModel: typeof Response,
    @InjectModel(Course)
    private readonly courseModel: typeof Course,
    @InjectConnection()
    private readonly sequelize: Sequelize,
  ) {}

  private toResponse(question: Question): QuestionResponseDto {
    const responses = [...(question.responses ?? [])].sort((a, b) =>
      a.createdAt.getTime() === b.createdAt.getTime()
        ? a.id.localeCompare(b.id)
        : a.createdAt.getTime() - b.createdAt.getTime(),
    );
    const options = responses.map((row) => row.option_text);
    const correctIndex = responses.findIndex((row) => row.is_correct);

    return {
      id: question.id,
      question: question.question,
      course_id: question.course_id,
      options,
      correct_answer: correctIndex >= 0 ? correctIndex : null,
      time_limit: question.time_limit,
      created_at: question.createdAt,
    };
  }

  private normalizeOptions(options: string[]): string[] {
    const normalized = options.map((item) => item.trim()).filter(Boolean);
    if (normalized.length < 2) {
      throw new BadRequestException(
        'response doit contenir au moins 2 options',
      );
    }
    return normalized;
  }

  private validateCorrectAnswer(
    correctAnswer: number,
    options: string[],
  ): void {
    if (correctAnswer < 0 || correctAnswer >= options.length) {
      throw new BadRequestException(
        'correct_answer doit être un index valide dans response',
      );
    }
  }

  private async ensureCourseExists(courseId: string): Promise<void> {
    const course = await this.courseModel.findByPk(courseId);
    if (!course) {
      throw new BadRequestException('Cours introuvable');
    }
  }

  private async getQuestionOrFail(id: string): Promise<Question> {
    const question = await this.questionModel.findByPk(id, {
      include: [{ model: Response }],
    });
    if (!question) {
      throw new NotFoundException('Question introuvable');
    }
    return question;
  }

  private async replaceResponses(
    questionId: string,
    questionText: string,
    options: string[],
    correctAnswer: number,
    transaction: Transaction,
  ): Promise<void> {
    await this.responseModel.destroy({
      where: { question_id: questionId },
      transaction,
    });
    await this.responseModel.bulkCreate(
      options.map((option_text, index) => ({
        question_id: questionId,
        question: questionText,
        option_text,
        is_correct: index === correctAnswer,
      })),
      { transaction },
    );
  }

  async create(dto: CreateQuestionDto): Promise<QuestionResponseDto> {
    const text = dto.question.trim();
    if (!text) {
      throw new BadRequestException('question est requis');
    }
    await this.ensureCourseExists(dto.course_id);
    const options = this.normalizeOptions(dto.response);
    this.validateCorrectAnswer(dto.correct_answer, options);

    const createdId = await this.sequelize.transaction(async (transaction) => {
      const question = await this.questionModel.create(
        {
          course_id: dto.course_id,
          question: text,
          time_limit: dto.time_limit ?? null,
        },
        { transaction },
      );
      await this.replaceResponses(
        question.id,
        text,
        options,
        dto.correct_answer,
        transaction,
      );
      return question.id;
    });

    return this.toResponse(await this.getQuestionOrFail(createdId));
  }

  async findAll(query: QuestionQueryDto): Promise<{
    data: QuestionResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;
    const where: WhereOptions<Question> = {};
    if (query.course_id !== undefined) {
      where.course_id = query.course_id;
    }

    const { rows, count } = await this.questionModel.findAndCountAll({
      where,
      include: [{ model: Response }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      subQuery: false,
    });
    return {
      data: rows.map((row) => this.toResponse(row)),
      total: count,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<QuestionResponseDto> {
    return this.toResponse(await this.getQuestionOrFail(id));
  }

  async update(
    id: string,
    dto: UpdateQuestionDto,
  ): Promise<QuestionResponseDto> {
    const question = await this.getQuestionOrFail(id);

    if (dto.course_id !== undefined) {
      await this.ensureCourseExists(dto.course_id);
      question.course_id = dto.course_id;
    }
    if (dto.question !== undefined) {
      const text = dto.question.trim();
      if (!text) {
        throw new BadRequestException('question est requis');
      }
      question.question = text;
    }
    if (dto.time_limit !== undefined) {
      question.time_limit = dto.time_limit;
    }

    await this.sequelize.transaction(async (transaction) => {
      await question.save({ transaction });

      if (dto.response !== undefined || dto.correct_answer !== undefined) {
        const current = this.toResponse(question);
        const options =
          dto.response !== undefined
            ? this.normalizeOptions(dto.response)
            : current.options;
        const correctAnswer =
          dto.correct_answer !== undefined
            ? dto.correct_answer
            : (current.correct_answer ?? 0);
        this.validateCorrectAnswer(correctAnswer, options);
        await this.replaceResponses(
          question.id,
          question.question,
          options,
          correctAnswer,
          transaction,
        );
      }
    });

    return this.toResponse(await this.getQuestionOrFail(id));
  }

  async remove(id: string): Promise<void> {
    const question = await this.getQuestionOrFail(id);
    await question.destroy();
  }
}
