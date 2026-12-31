import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoomsService } from './room.service.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('branches/:branchId/rooms')
@UseGuards(AuthGuard)
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER)
  findAll(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @CurrentUser() user: User,
  ) {
    return this.roomsService.findAll(branchId, user);
  }

  @Post()
  @Roles(RoleEnum.ADMIN)
  create(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Body() dto: CreateRoomDto,
  ) {
    return this.roomsService.create(branchId, dto);
  }

  @Patch(':id')
  @Roles(RoleEnum.ADMIN)
  update(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoomDto,
  ) {
    return this.roomsService.update(branchId, id, dto);
  }
}
