import { IsString, Length } from 'class-validator';

export class StartAttemptDto {
  @IsString()
  @Length(1, 80)
  quizSlug: string;
}
