import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service.js';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { EnrollDto } from './dto/enroll.dto.js';
import { WithdrawDto } from './dto/withdraw.dto.js';
import { TransferDto } from './dto/transfer.dto.js';

@Controller('classes/:classId/enrollments')
@UseGuards(AuthGuard)
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF)
export class EnrollmentsController {
  constructor(private service: EnrollmentsService) {}

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER)
  findAll(
    @Param('classId', ParseUUIDPipe) classId: string,
    @CurrentUser() user: User,
  ) {
    return this.service.findByClass(classId, user);
  }

  @Post()
  enroll(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Body() dto: EnrollDto,
    @CurrentUser() user: User,
  ) {
    return this.service.enroll(classId, dto, user);
  }

  @Post(':id/withdraw')
  withdraw(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: WithdrawDto,
    @CurrentUser() user: User,
  ) {
    return this.service.withdraw(classId, id, dto, user);
  }

  @Post(':id/transfer')
  transfer(
    @Param('classId', ParseUUIDPipe) classId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransferDto,
    @CurrentUser() user: User,
  ) {
    return this.service.transfer(classId, id, dto, user);
  }
}
