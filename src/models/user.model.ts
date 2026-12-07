import {
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { Section } from './section.model';

export enum UserRoleEnum {
  ADMIN = 'admin',
  USER = 'user',
}

interface UserCreationAttributes {
  email: string;
  country?: string | null;
  province?: string | null;
  avatar?: string | null;
  role?: UserRoleEnum;
  section_id?: number | null;
  current_streak?: number;
  longest_streak?: number;
  longitude?: number | null;
  latitude?: number | null;
}

@Table({
  tableName: 'users',
  timestamps: true,
})
export class User extends Model<User, UserCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare email: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare country: string | null;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare province: string | null;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare avatar: string | null;

  @Default(UserRoleEnum.USER)
  @Column({
    type: DataType.ENUM(...Object.values(UserRoleEnum)),
    allowNull: false,
  })
  declare role: UserRoleEnum;

  @ForeignKey(() => Section)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare section_id: number | null;

  @BelongsTo(() => Section)
  declare section: Section | null;

  @Default(0)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare current_streak: number;

  @Default(0)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare longest_streak: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  declare longitude: number | null;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  declare latitude: number | null;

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
