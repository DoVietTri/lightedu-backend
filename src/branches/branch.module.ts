import { Module } from '@nestjs/common';
import { BranchesService } from './branch.service.js';
import { BranchesController } from './branch.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from './entities/branch.entity.js';
import { User } from '../users/entities/user.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, User])],
  controllers: [BranchesController],
  providers: [BranchesService],
})
export class BranchesModule {}
