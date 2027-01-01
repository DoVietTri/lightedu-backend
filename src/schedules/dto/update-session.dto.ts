import { IsDateString, IsOptional, IsUUID, Matches } from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class UpdateSessionDto {
  @IsOptional()
  @Matches(DATE)
  @IsDateString()
  date?: string;

  @IsOptional()
  @Matches(TIME)
  startTime?: string;

  @IsOptional()
  @Matches(TIME)
  endTime?: string;

  @IsOptional()
  @IsUUID()
  roomId?: string;

  @IsOptional()
  @IsUUID()
  substituteId?: string | null;
}
