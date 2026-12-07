import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProfileResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'email', example: 'student@example.com' })
  email: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  avatar: string | null;

  @ApiPropertyOptional({
    example: 'Latin-Philo',
    nullable: true,
    description: 'Resolved section title from catalog',
  })
  section: string | null;

  @ApiPropertyOptional({
    example: 1,
    nullable: true,
  })
  section_id: number | null;

  @ApiProperty({ type: String, format: 'date-time' })
  created_at: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updated_at: Date;
}
