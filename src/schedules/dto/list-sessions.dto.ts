import { IsDateString, IsOptional, IsUUID, Matches } from 'class-validator';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class ListSessionsDto {
  @Matches(DATE)
  @IsDateString()
  from: string;

  @Matches(DATE)
  @IsDateString()
  to: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsUUID()
  classId?: string;
}
