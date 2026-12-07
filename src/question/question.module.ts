import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Question } from '../models/question.model';
import { Response } from '../models/response.model';
import { Course } from '../models/course.model';
import { User } from '../models/user.model';
import { QuestionService } from './question.service';
import { QuestionController } from './question.controller';
import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [SequelizeModule.forFeature([Question, Response, Course, User])],
  providers: [QuestionService, RolesGuard],
  controllers: [QuestionController],
  exports: [QuestionService],
})
export class QuestionModule {}
