import { Module } from '@nestjs/common';
import { BranchesService } from './branch.service.js';
import { BranchesController } from './branch.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from './entities/branch.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/user.module.js';
import { BranchMembersController } from './branch-members.controller.js';
import { BranchMembersService } from './branch-members.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, User]), UsersModule],
  controllers: [BranchesController, BranchMembersController],
  providers: [BranchesService, BranchMembersService],
  exports: [BranchesService, BranchMembersService],
})
export class BranchesModule {}
