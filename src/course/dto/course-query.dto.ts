import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { parseSectionIdInput } from '../../common/parse-section-id';

export class CourseQueryDto {
  @ApiPropertyOptional({
    example: 2,
    description: 'Filter by item section id (accepts 2 or legacy "02")',
  })
  @IsOptional()
  @Transform(({ value }) => parseSectionIdInput(value))
  @IsInt()
  @Min(1)
  section_id?: number;

  @ApiPropertyOptional({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Filter by parent item id',
  })
  @IsOptional()
  @IsUUID()
  item_id?: string;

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
