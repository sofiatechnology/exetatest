import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, ValidateIf } from 'class-validator';

export type ProfileUpdateRequest = {
  country?: string;
  province?: string;
  section_id?: number;
};

/** Body for PATCH /users/me/profile — all fields optional; omit keys you do not want to change. */
export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'CD',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  country?: string | null;

  @ApiPropertyOptional({
    example: 'Kinshasa',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  province?: string | null;

  @ApiPropertyOptional({
    example: 1,
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @Type(() => Number)
  @IsInt()
  section_id?: number | null;
}
