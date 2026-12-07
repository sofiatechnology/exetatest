import {
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { Question } from './question.model';

interface ResponseCreationAttributes {
  question_id: string;
  question?: string | null;
  option_text: string;
  is_correct?: boolean;
}

@Table({
  tableName: 'responses',
  timestamps: true,
})
export class Response extends Model<Response, ResponseCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => Question)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare question_id: string;

  @BelongsTo(() => Question)
  declare questionRecord: Question;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare question: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare option_text: string;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
  })
  declare is_correct: boolean;

  declare createdAt: Date;
  declare updatedAt: Date;
}
