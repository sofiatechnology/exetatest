import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSectionDto {
  @ApiProperty({ example: 'LATIN – PHILO' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
