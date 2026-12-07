import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserAuthResponseDto {
  @ApiProperty({ format: 'email', example: 'student@example.com' })
  email: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  avatar?: string | null;

  @ApiProperty({ type: 'boolean' })
  hasSelectedSections: boolean;

  @ApiProperty({ type: 'number', example: 4 })
  current_streak: number;

  @ApiProperty({ type: 'number', example: 9 })
  longest_streak: number;

  @ApiPropertyOptional({ example: 'CD', nullable: true })
  country?: string | null;

  @ApiPropertyOptional({ example: 'Kinshasa', nullable: true })
  province?: string | null;

  @ApiPropertyOptional({
    example: 'Latin-Philo',
    nullable: true,
    description: 'Resolved section title from catalog',
  })
  section?: string | null;

  @ApiPropertyOptional({ example: 1, nullable: true })
  section_id?: number | null;
}
