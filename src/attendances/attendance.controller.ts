import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { AttendanceService } from './attendance.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { SaveAttendanceDto } from './dto/save-attendance.dto.js';

@Controller('sessions/:sessionId/attendance')
@UseGuards(AuthGuard)
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER)
export class AttendanceController {
  constructor(private attendancesService: AttendanceService) {}

  @Get()
  getSheet(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: User,
  ) {
    return this.attendancesService.getSheet(sessionId, user);
  }

  @Put()
  save(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Body() dto: SaveAttendanceDto,
    @CurrentUser() user: User,
  ) {
    return this.attendancesService.save(sessionId, dto, user);
  }
}
