import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './user.service.js';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum } from './entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { ListUsersDto } from './dto/list-users.dto.js';

@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(RoleEnum.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles(RoleEnum.ADMIN)
  findAll(@Query() query: ListUsersDto) {
    return this.usersService.findAll(query);
  }
}
