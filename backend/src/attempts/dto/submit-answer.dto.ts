import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class SubmitAnswerDto {
  @IsString()
  questionId: string;

  @IsOptional()
  @IsString()
  optionId?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  reactionTimeMs: number;
}
