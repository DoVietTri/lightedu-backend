import { IsIn, IsOptional, IsUUID } from 'class-validator';

export class ImportStudentsDto {
  @IsUUID()
  branchId: string;

  @IsOptional()
  @IsIn(['true', 'false'])
  dryRun?: 'true' | 'false';
}
