import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEnum, User } from '../../users/entities/user.entity.js';

export const Roles = (...roles: RoleEnum[]) => SetMetadata('roles', roles);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwt: JwtService,
    private reflector: Reflector,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException();

    let id: unknown;
    try {
      id = (await this.jwt.verifyAsync(token)).sub;
    } catch {
      throw new UnauthorizedException();
    }
    if (typeof id !== 'string') throw new UnauthorizedException();

    const user = await this.users.findOne({
      where: { id, isActive: true },
      relations: {
        branches: true,
      },
    });

    if (!user) throw new UnauthorizedException();
    req.user = user;

    const roles = this.reflector.getAllAndOverride<RoleEnum[]>('roles', [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    return !roles || roles.includes(user.role);
  }
}
