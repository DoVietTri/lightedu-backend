import { IsDateString } from 'class-validator';

export class WithdrawDto {
  @IsDateString()
  endDate: string;
}
