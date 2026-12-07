import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateQuestionDto {
  @ApiProperty({ example: 'Quelle est la capitale du Nord-Kivu ?' })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Parent course id',
  })
  @IsUUID()
  course_id: string;

  @ApiProperty({
    example: ['goma', 'bukavu', 'beni'],
    type: [String],
    description: 'Answer options',
  })
  @IsArray()
  @ArrayMinSize(2)
  @IsString({ each: true })
  response: string[];

  @ApiProperty({
    example: 0,
    description: '0-based index of the correct option in response',
  })
  @IsInt()
  @Min(0)
  correct_answer: number;

  @ApiPropertyOptional({
    example: 30,
    description: 'Optional time limit in seconds',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  time_limit?: number;
}
