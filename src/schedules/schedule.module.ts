import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionsController } from './sessions.controller.js';
import { SessionsService } from './sessions.service.js';
import { ClassSchedule } from './entities/class-schedule.entity.js';
import { ClassesModule } from '../classes/class.module.js';
import { RoomsModule } from '../rooms/room.module.js';
import { UsersModule } from '../users/user.module.js';
import { SchedulesController } from './schedule.controller.js';
import { SchedulesService } from './schedule.service.js';
import { Session } from './entities/session.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ClassSchedule, Session]),
    ClassesModule,
    RoomsModule,
    UsersModule,
  ],
  controllers: [SchedulesController, SessionsController],
  providers: [SchedulesService, SessionsService],
  exports: [SessionsService],
})
export class SchedulesModule {}
