import {
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreateMakeupDto {
  @IsUUID()
  classId: string;

  @Matches(DATE)
  @IsDateString()
  date: string;

  @Matches(TIME)
  startTime: string;

  @Matches(TIME)
  endTime: string;

  @IsUUID()
  roomId: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}
