import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { Course } from './course.model';
import { Response } from './response.model';

interface QuestionCreationAttributes {
  course_id: string | null;
  question: string;
  time_limit?: number | null;
}

@Table({
  tableName: 'question',
  updatedAt: false,
})
export class Question extends Model<Question, QuestionCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => Course)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  declare course_id: string | null;

  @BelongsTo(() => Course)
  declare course: Course;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare question: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare time_limit: number | null;

  @HasMany(() => Response)
  declare responses: Response[];

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare createdAt: Date;
}
