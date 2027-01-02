import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceController } from './attendance.controller.js';
import { AttendanceService } from './attendance.service.js';
import { Attendance } from './entities/attendance.entity.js';
import { AttendanceLog } from './entities/attendance-log.entity.js';
import { ClassesModule } from '../classes/class.module.js';
import { SchedulesModule } from '../schedules/schedule.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Attendance, AttendanceLog]),
    ClassesModule,
    SchedulesModule,
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
