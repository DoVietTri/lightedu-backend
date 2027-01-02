import { Module } from '@nestjs/common';
import { ClassesController } from './class.controller.js';
import { ClassesService } from './class.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Class } from './entities/class.entity.js';
import { Enrollment } from './entities/enrollment.entity.js';
import { BranchesModule } from '../branches/branch.module.js';
import { UsersModule } from '../users/user.module.js';
import { EnrollmentsController } from './enrollments.controller.js';
import { EnrollmentsService } from './enrollments.service.js';
import { StudentsModule } from '../students/student.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Class, Enrollment]),
    BranchesModule,
    UsersModule,
    StudentsModule,
  ],
  controllers: [ClassesController, EnrollmentsController],
  providers: [ClassesService, EnrollmentsService],
  exports: [ClassesService, EnrollmentsService],
})
export class ClassesModule {}
