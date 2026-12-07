import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class QuestionResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'Quelle est la capitale du Nord-Kivu ?' })
  question: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  course_id: string | null;

  @ApiProperty({
    example: ['goma', 'bukavu', 'beni'],
    type: [String],
  })
  options: string[];

  @ApiProperty({ example: 0 })
  correct_answer: number | null;

  @ApiPropertyOptional({ example: 30, nullable: true })
  time_limit: number | null;

  @ApiProperty({ example: '2024-06-07T12:00:00.000Z' })
  created_at: Date;
}
