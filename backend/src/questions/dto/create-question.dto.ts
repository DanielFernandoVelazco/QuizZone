import { Difficulty, QuestionType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';

export class CreateOptionDto {
  @IsString()
  @Matches(/^[A-D]$/, { message: 'label debe ser A, B, C o D' })
  label: string;

  @IsString()
  @Length(1, 500)
  text: string;

  @IsBoolean()
  isCorrect: boolean;

  @IsOptional()
  @IsString()
  explanation?: string;
}

export class CreateQuestionDto {
  @IsString()
  @Length(3, 40)
  @Matches(/^[A-Z0-9-]+$/, {
    message: 'code debe ser MAYÚSCULAS, números y guiones (ej: JS-Q-001)',
  })
  code: string;

  @IsOptional()
  @IsEnum(QuestionType)
  type?: QuestionType;

  @IsString()
  @Length(10, 2000)
  prompt: string;

  @IsOptional()
  @IsString()
  codeBlockLanguage?: string;

  @IsOptional()
  @IsString()
  codeBlockContent?: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options: CreateOptionDto[];
}
