import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateClassDto {
  @IsUUID()
  branchId: string;

  @IsOptional()
  @IsUUID()
  teacherId?: string | null;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  subject: string;

  @IsInt()
  @Min(0)
  @Max(10_000_000)
  feePerSession: number;

  @IsInt()
  @Min(1)
  @Max(200)
  maxStudents: number;
}
