import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Item } from '../models/item.model';
import { Course } from '../models/course.model';
import { Question } from '../models/question.model';
import { Response } from '../models/response.model';
import { User } from '../models/user.model';
import { ItemService } from './item.service';
import { ItemController } from './item.controller';
import { AdminItemsController } from './admin-items.controller';
import { AdminItemController } from './admin-item.controller';
import { SectionsModule } from '../sections/sections.module';
import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [
    SequelizeModule.forFeature([Item, Course, Question, Response, User]),
    SectionsModule,
  ],
  providers: [ItemService, RolesGuard],
  controllers: [ItemController, AdminItemsController, AdminItemController],
  exports: [ItemService],
})
export class ItemModule {}
