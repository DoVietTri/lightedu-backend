import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from './entities/room.entity.js';
import { BranchesModule } from '../branches/branch.module.js';
import { RoomsController } from './room.controller.js';
import { RoomsService } from './room.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Room]), BranchesModule],
  controllers: [RoomsController],
  providers: [RoomsService],
  exports: [RoomsService],
})
export class RoomsModule {}
