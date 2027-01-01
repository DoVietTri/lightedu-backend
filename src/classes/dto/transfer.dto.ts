import { IsDateString, IsUUID } from 'class-validator';

export class TransferDto {
  @IsUUID()
  toClassId: string;

  @IsDateString()
  date: string;
}
