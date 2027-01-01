import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CreateScheduleDto } from './dto/create-schedule.dto.js';
import { GenerateDto } from './dto/generate.dto.js';
import { SchedulesService } from './schedule.service.js';

@Controller('classes/:classId')
@UseGuards(AuthGuard)
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF)
export class SchedulesController {
  constructor(private schedulesService: SchedulesService) {}

  @Get('schedules')
  findAll(
    @Param('classId', ParseUUIDPipe) classId: string,
    @CurrentUser() user: User,
  ) {
    return this.schedulesService.findAll(classId, user);
  }

  @Post('schedules')
  create(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Body() dto: CreateScheduleDto,
    @CurrentUser() user: User,
  ) {
    return this.schedulesService.create(classId, dto, user);
  }

  @Delete('schedules/:id')
  remove(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.schedulesService.remove(classId, id, user);
  }

  @Post('sessions/generate')
  generate(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Body() dto: GenerateDto,
    @CurrentUser() user: User,
  ) {
    return this.schedulesService.generate(classId, dto, user);
  }
}
