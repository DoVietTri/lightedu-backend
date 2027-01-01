import { IsInt, IsUUID, Matches, Max, Min } from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateScheduleDto {
  @IsInt()
  @Min(1)
  @Max(7)
  weekday: number;

  @Matches(TIME)
  startTime: string;

  @Matches(TIME)
  endTime: string;

  @IsUUID()
  roomId: string;
}
