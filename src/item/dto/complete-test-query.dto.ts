import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { parseSectionIdInput } from '../../common/parse-section-id';

export class CompleteTestQueryDto {
  @ApiProperty({
    example: 1,
    description:
      'Section identifier used to select the complete test (accepts 1 or legacy "01").',
  })
  @Transform(({ value }) => parseSectionIdInput(value))
  @IsInt()
  @Min(1)
  section_id: number;

  @ApiPropertyOptional({
    example: 2024,
    minimum: 1900,
    maximum: 2100,
    description:
      'Optional exam year. When omitted, an available year is selected randomly for each category.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;
}
