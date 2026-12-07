import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CourseResponseDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'Mathématiques' })
  name: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  item_id: string;

  @ApiPropertyOptional({ example: 'Chimie organique', nullable: true })
  title: string | null;

  @ApiPropertyOptional({ example: 'Texte de passage', nullable: true })
  passage: string | null;

  @ApiPropertyOptional({ example: 'Auteur', nullable: true })
  author: string | null;

  @ApiProperty({ example: '2024-06-07T12:00:00.000Z' })
  created_at: Date;

  @ApiProperty({ example: '2024-06-07T12:00:00.000Z' })
  updated_at: Date;
}
