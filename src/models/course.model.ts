import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { Item } from './item.model';
import { Question } from './question.model';

interface CourseCreationAttributes {
  item_id: string;
  name: string;
  title?: string | null;
  passage?: string | null;
  author?: string | null;
}

@Table({
  tableName: 'courses',
  timestamps: true,
})
export class Course extends Model<Course, CourseCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => Item)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare item_id: string;

  @BelongsTo(() => Item)
  declare item: Item;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare title: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare passage: string | null;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare author: string | null;

  @HasMany(() => Question)
  declare questions: Question[];

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare createdAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare updatedAt: Date;
}
