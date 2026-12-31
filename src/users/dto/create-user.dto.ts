import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RoleEnum } from '../entities/user.entity.js';

export class CreateUserDto {
  @IsString()
  @Matches(/^(03|05|07|08|09)[0-9]{8}$/, {
    message: 'Số điện thoại không hợp lệ',
  })
  phone: string;

  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải từ 6 đến 12 kí tự' })
  @MaxLength(12, { message: 'Mật khẩu phải từ 6 đến 12 kí tự' })
  password: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @IsEnum(RoleEnum)
  role: RoleEnum;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  branchIds?: string[];
}
