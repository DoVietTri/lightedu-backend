import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SessionsService } from './sessions.service.js';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { ListSessionsDto } from './dto/list-sessions.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CreateMakeupDto } from './dto/create-makeup.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { CancelSessionDto } from './dto/cancel-session.dto.js';

@Controller('sessions')
@UseGuards(AuthGuard)
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF)
export class SessionsController {
  constructor(private service: SessionsService) {}

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER)
  findAll(@Query() query: ListSessionsDto, @CurrentUser() user: User) {
    return this.service.findAll(query, user);
  }

  @Post()
  createMakeup(@Body() dto: CreateMakeupDto, @CurrentUser() user: User) {
    return this.service.createMakeup(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSessionDto,
    @CurrentUser() user: User,
  ) {
    return this.service.update(id, dto, user);
  }

  @Post(':id/cancel')
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelSessionDto,
    @CurrentUser() user: User,
  ) {
    return this.service.cancel(id, dto.reason, user);
  }
}
