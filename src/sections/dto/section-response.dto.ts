import { ApiProperty } from '@nestjs/swagger';

export class SectionResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'LATIN – PHILO' })
  name: string;
}
