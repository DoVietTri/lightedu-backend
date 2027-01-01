import { IsDateString, Matches } from 'class-validator';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class GenerateDto {
  @Matches(DATE)
  @IsDateString()
  from: string;

  @Matches(DATE)
  @IsDateString()
  to: string;
}
