import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { LoginCommand, LoginResponse } from './interfaces/login.interface.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

const salt = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(command: LoginCommand): Promise<LoginResponse> {
    try {
      const { phone, password } = command;

      const user = await this.users.findOne({
        where: { phone, isActive: true },
        select: { id: true, passwordHash: true },
      });

      const isCorrectPassword = await bcrypt.compare(
        password,
        user?.passwordHash || '',
      );

      if (!user || !isCorrectPassword) {
        throw new UnauthorizedException('Sai số điện thoại hoặc mật khẩu');
      }

      const accessToken = await this.signJwtToken(user);

      return { accessToken };
    } catch (error) {
      throw error;
    }
  }

  async signJwtToken(user: User) {
    return await this.jwt.signAsync({
      sub: user.id,
    });
  }
}
