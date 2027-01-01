import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateStudentDto } from './create-student.dto.js';

export class UpdateStudentDto extends PartialType(CreateStudentDto, {
  skipNullProperties: false,
}) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
