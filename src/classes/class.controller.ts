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
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { ClassesService } from './class.service.js';
import { CreateClassDto } from './dto/create-class.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UpdateClassDto } from './dto/update-class.dto.js';

@UseGuards(AuthGuard)
@Controller('classes')
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER)
  findAll(
    @CurrentUser() user: User,
    @Query('branchId', new ParseUUIDPipe({ optional: true })) branchId?: string,
  ) {
    return this.classesService.findAll(user, branchId);
  }

  @Get('teachers')
  teachers(
    @Query('branchId', ParseUUIDPipe) branchId: string,
    @CurrentUser() user: User,
  ) {
    return this.classesService.teachers(branchId, user);
  }

  @Post()
  create(@Body() dto: CreateClassDto, @CurrentUser() user: User) {
    return this.classesService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClassDto,
    @CurrentUser() user: User,
  ) {
    return this.classesService.update(id, dto, user);
  }
}
