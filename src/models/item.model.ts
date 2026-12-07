import {
  BeforeValidate,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { Course } from './course.model';
import { Section } from './section.model';

export enum ItemCategoryEnum {
  CULTURE_GENERALE = 'cg',
  SCIENCES = 'sc',
  COURS_OPTIONS = 'co',
  LANGUES = 'la',
}

/** @deprecated Prefer ItemCategoryEnum — kept for existing DTO/import compatibility. */
export const ItemTypeEnum = ItemCategoryEnum;
export type ItemTypeEnum = ItemCategoryEnum;

interface ItemCreationAttributes {
  year: number;
  category: ItemCategoryEnum;
  section_id: number;
  is_all_sections?: boolean;
}

@Table({
  tableName: 'items',
  timestamps: true,
})
export class Item extends Model<Item, ItemCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare year: number;

  @Column({
    type: DataType.ENUM(...Object.values(ItemCategoryEnum)),
    allowNull: false,
  })
  declare category: ItemCategoryEnum;

  @ForeignKey(() => Section)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare section_id: number;

  @BelongsTo(() => Section)
  declare section: Section;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
  })
  declare is_all_sections: boolean;

  @HasMany(() => Course)
  declare courses: Course[];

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

  /** Compatibility alias used by older API responses. */
  get type(): ItemCategoryEnum {
    return this.category;
  }

  /** Compatibility alias used by older API responses. */
  get universal(): boolean {
    return this.is_all_sections;
  }

  @BeforeValidate
  static applyLanguageAllSections(item: Item): void {
    if (item.category === ItemCategoryEnum.LANGUES) {
      item.is_all_sections = true;
    }
  }
}
