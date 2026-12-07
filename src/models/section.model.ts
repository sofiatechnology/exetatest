import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { Item } from './item.model';
import { User } from './user.model';

interface SectionCreationAttributes {
  name: string;
  id?: number;
}

@Table({
  tableName: 'sections',
  timestamps: false,
})
export class Section extends Model<Section, SectionCreationAttributes> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @HasMany(() => Item)
  declare items: Item[];

  @HasMany(() => User)
  declare users: User[];
}
