import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @Matches(/^(03|05|07|08|09)[0-9]{8}$/, {
    message: 'Số điện thoại không hợp lệ',
  })
  phone: string;

  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải từ 6 đến 12 kí tự' })
  @MaxLength(12, { message: 'Mật khẩu phải từ 6 đến 12 kí tự' })
  password: string;
}
