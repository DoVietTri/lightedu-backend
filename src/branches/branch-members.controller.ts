import {
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';

import { BranchMembersService } from './branch-members.service.js';
import { AuthGuard, Roles } from '../auth/guards/auth.guard.js';
import { RoleEnum } from '../users/entities/user.entity.js';

@Controller('branches/:branchId/members/:userId')
@UseGuards(AuthGuard)
@Roles(RoleEnum.ADMIN)
export class BranchMembersController {
  constructor(private branchMembersService: BranchMembersService) {}

  @Put()
  add(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.branchMembersService.add(branchId, userId);
  }

  @Delete()
  remove(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.branchMembersService.remove(branchId, userId);
  }
}
