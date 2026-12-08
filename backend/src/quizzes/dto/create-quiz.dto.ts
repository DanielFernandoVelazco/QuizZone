import { Difficulty, QuizMode, QuizStatus } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Min,
} from 'class-validator';

export class CreateQuizDto {
  @IsString()
  @Length(3, 40)
  @Matches(/^[A-Z0-9-]+$/, {
    message: 'code debe ser MAYÚSCULAS, números y guiones (ej: JS-2024-MOD)',
  })
  code: string;

  @IsString()
  @Length(3, 60)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug debe ser minúsculas, números y guiones',
  })
  slug: string;

  @IsString()
  @Length(5, 200)
  title: string;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  description?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  imageUrl?: string;

  @IsString()
  categoryId: string;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsOptional()
  @IsEnum(QuizMode)
  mode?: QuizMode;

  @IsOptional()
  @IsInt()
  @Min(1)
  questionCount?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  secondsPerQuestion?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  lives?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  requiredAccuracy?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  xpReward?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  coinReward?: number;

  @IsOptional()
  @IsEnum(QuizStatus)
  status?: QuizStatus;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  version?: string;

  @IsOptional()
  @IsString()
  season?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
