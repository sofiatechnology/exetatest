import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Course } from '../models/course.model';
import { Item } from '../models/item.model';
import { Question } from '../models/question.model';
import { User } from '../models/user.model';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';
import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [SequelizeModule.forFeature([Course, Item, Question, User])],
  providers: [CourseService, RolesGuard],
  controllers: [CourseController],
  exports: [CourseService],
})
export class CourseModule {}
