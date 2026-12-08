import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { parseSectionIdInput } from '../../common/parse-section-id';

export class SetSectionsDto {
  @ApiProperty({
    example: 1,
    description: 'Numeric section id (accepts 1 or legacy "01")',
  })
  @Transform(({ value }) => parseSectionIdInput(value))
  @IsInt()
  @Min(1)
  section_id: number;
}
