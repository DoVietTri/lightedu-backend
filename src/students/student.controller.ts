import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { StudentsService } from './student.service.js';
import { ListStudentsDto } from './dto/list-students.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImportStudentsDto } from './dto/import-students.dto.js';
import { StudentsImportService } from './students-import.service.js';

@UseGuards(AuthGuard)
@Controller('students')
@Roles(RoleEnum.ADMIN, RoleEnum.STAFF)
export class StudentsController {
  constructor(
    private readonly studentsService: StudentsService,
    private importer: StudentsImportService,
  ) {}

  @Get('import-template')
  async template() {
    return new StreamableFile(await this.importer.template(), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: 'attachment; filename="mau-nhap-hoc-vien.xlsx"',
    });
  }

  @Get()
  findAll(@Query() dto: ListStudentsDto, @CurrentUser() user: User) {
    return this.studentsService.findAll(dto, user);
  }

  @Post()
  create(@Body() dto: CreateStudentDto, @CurrentUser() user: User) {
    return this.studentsService.create(dto, user);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.studentsService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStudentDto,
    @CurrentUser() user: User,
  ) {
    return this.studentsService.update(id, dto, user);
  }

  @Post('import')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  import(
    @UploadedFile() file: Express.Multer.File,
    @Query() { branchId, dryRun }: ImportStudentsDto,
    @CurrentUser() user: User,
  ) {
    if (!file) throw new BadRequestException('Chưa chọn file');
    return this.importer.import(
      file.buffer,
      branchId,
      dryRun !== 'false',
      user,
    );
  }
}
