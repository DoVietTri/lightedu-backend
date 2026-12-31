import { Injectable } from '@nestjs/common';
import { BranchesService } from './branch.service.js';
import { UsersService } from '../users/user.service.js';

@Injectable()
export class BranchMembersService {
  constructor(
    private branchesService: BranchesService,
    private usersService: UsersService,
  ) {}

  async add(branchId: string, userId: string) {
    await this.branchesService.assertExists(branchId);
    await this.usersService.assignBranch(userId, branchId);
  }

  remove(branchId: string, userId: string) {
    return this.usersService.removeBranch(userId, branchId);
  }
}
