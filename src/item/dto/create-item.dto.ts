import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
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
    description: 'Numeric section id from GET /sections',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  section_id: number;

  @ApiProperty({ example: 2024, minimum: 1900, maximum: 2100 })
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
