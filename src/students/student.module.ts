import { Module } from '@nestjs/common';
import { StudentsController } from './student.controller.js';
import { StudentsService } from './student.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from './entities/student.entity.js';
import { StudentGuardian } from './entities/student-guardian.entity.js';
import { GuardiansModule } from '../guardians/guardian.module.js';
import { BranchesModule } from '../branches/branch.module.js';
import { StudentsImportService } from './students-import.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, StudentGuardian]),
    GuardiansModule,
    BranchesModule,
  ],
  controllers: [StudentsController],
  providers: [StudentsService, StudentsImportService],
  exports: [StudentsService],
})
export class StudentsModule {}
