import { ApiPropertyOptional } from '@nestjs/swagger';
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

export class UpdateItemDto {
  @ApiPropertyOptional({
    enum: ItemTypeEnum,
    example: ItemTypeEnum.SCIENCES,
  })
  @IsOptional()
  @IsEnum(ItemTypeEnum)
  type?: ItemTypeEnum;

  @ApiPropertyOptional({
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  section_id?: number;

  @ApiPropertyOptional({ example: 2024, minimum: 1900, maximum: 2100 })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  universal?: boolean;
}
