import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ example: 'Mathématiques' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Parent quiz item id',
  })
  @IsUUID()
  item_id: string;

  @ApiPropertyOptional({ example: 'Chimie organique' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ example: 'Texte de passage…' })
  @IsOptional()
  @IsString()
  passage?: string;

  @ApiPropertyOptional({ example: 'Auteur du texte' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  author?: string;
}
