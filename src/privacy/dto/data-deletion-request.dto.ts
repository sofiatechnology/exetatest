import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  Equals,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export const DATA_DELETION_REQUEST_TYPES = [
  'all',
  'partial',
  'anonymize',
] as const;

export type DataDeletionRequestType =
  (typeof DATA_DELETION_REQUEST_TYPES)[number];

export const DATA_DELETION_CATEGORIES = [
  'progress',
  'quizHistory',
  'personalInfo',
  'localData',
] as const;

export type DataDeletionCategory = (typeof DATA_DELETION_CATEGORIES)[number];

export class DataToDeleteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  progress?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  quizHistory?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  personalInfo?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  localData?: boolean;
}

export class DataDeletionRequestDto {
  @ApiProperty({ example: 'eleve@email.com' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: "L'email n'est pas valide" })
  @IsNotEmpty({ message: "L'email est requis" })
  email: string;

  @ApiProperty({ enum: DATA_DELETION_REQUEST_TYPES })
  @IsIn(DATA_DELETION_REQUEST_TYPES)
  requestType: DataDeletionRequestType;

  @ApiPropertyOptional({ type: DataToDeleteDto })
  @ValidateIf((dto: DataDeletionRequestDto) => dto.requestType === 'partial')
  @ValidateNested()
  @Type(() => DataToDeleteDto)
  dataToDelete?: DataToDeleteDto;

  @ApiPropertyOptional({ example: 'Je n’utilise plus l’application.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;

  @ApiProperty()
  @Equals(true, {
    message: 'Vous devez confirmer que cette action est irréversible.',
  })
  confirmUnderstanding: boolean;

  @ApiPropertyOptional({ example: 'web' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  platform?: string;

  @ApiPropertyOptional({ example: 'compte@email.com' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @ValidateIf(
    (dto: DataDeletionRequestDto) =>
      typeof dto.accountEmail === 'string' && dto.accountEmail.length > 0,
  )
  @IsEmail()
  accountEmail?: string;

  @ApiPropertyOptional({
    description: 'Champ honeypot. Doit rester vide.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  company?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Catégories sélectionnées, envoyées par le client.',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(DATA_DELETION_CATEGORIES, { each: true })
  selectedCategories?: DataDeletionCategory[];
}
