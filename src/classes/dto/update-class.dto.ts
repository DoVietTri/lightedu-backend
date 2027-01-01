import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateClassDto } from './create-class.dto.js';

// không cho đổi cơ sở của lớp đã tạo
export class UpdateClassDto extends PartialType(
  OmitType(CreateClassDto, ['branchId'] as const),
  {
    skipNullProperties: false,
  },
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
