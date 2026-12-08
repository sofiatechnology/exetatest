import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { parseSectionIdInput } from '../../common/parse-section-id';
import { ItemTypeEnum } from '../../models/item.model';

export class CreateItemDto {
  @ApiProperty({
    enum: ItemTypeEnum,
    example: ItemTypeEnum.SCIENCES,
    description:
      "Item category: cg (culture générale), sc (sciences), co (cours d'options), la (langues)",
  })
  @IsEnum(ItemTypeEnum)
  type: ItemTypeEnum;

  @ApiProperty({
    example: 8,
    description:
      'Numeric section id from GET /sections (accepts 8 or legacy "08")',
  })
  @Transform(({ value }) => parseSectionIdInput(value))
  @IsInt()
  @Min(1)
  section_id: number;

  @ApiProperty({ example: 2024, minimum: 1900, maximum: 2100 })
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description:
      'When true, the item is available for every section. Language (la) items are always treated as universal.',
  })
  @IsOptional()
  @IsBoolean()
  universal?: boolean;
}
