import { ApiPropertyOptional } from '@nestjs/swagger';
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

export class ItemQueryDto {
  @ApiPropertyOptional({ enum: ItemTypeEnum })
  @IsOptional()
  @IsEnum(ItemTypeEnum)
  type?: ItemTypeEnum;

  @ApiPropertyOptional({
    example: 2,
    description: 'Numeric section id (accepts 2 or legacy "02")',
  })
  @IsOptional()
  @Transform(({ value }) => parseSectionIdInput(value))
  @IsInt()
  @Min(1)
  section_id?: number;

  @ApiPropertyOptional({ example: 2024 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value as boolean | undefined;
  })
  @IsBoolean()
  universal?: boolean;

  @ApiPropertyOptional({ example: 1, minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
